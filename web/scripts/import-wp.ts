/**
 * Übernimmt Inhalte der alten WordPress-Seite über deren öffentliche REST-API:
 * Kategorien, Seiten (mit Hierarchie und gleichen Adressen), News-Beiträge, Termine
 * (Plugin „The Events Calendar“), Bilder und verlinkte Dokumente (PDF, Word, …).
 *
 * Mehrfach ausführbar: Bereits importierte Einträge werden aktualisiert, nicht dupliziert.
 *
 *   pnpm import:wp                                   # alles
 *   IMPORT_ONLY=categories,pages pnpm import:wp      # nur bestimmte Teile
 *   IMPORT_LIMIT=20 pnpm import:wp                   # nur die neuesten 20 Beiträge (zum Testen)
 *   WP_URL=https://www.kepler-chemnitz.de            # Quelle (Standard)
 */
import { JSDOM } from 'jsdom'
import { getPayload, type Payload } from 'payload'
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'

import config from '../src/payload.config'
import { toSlug } from '../src/utilities/slugify'

const WP = (process.env.WP_URL || 'https://www.kepler-chemnitz.de').replace(/\/$/, '')
const WP_HOST = new URL(WP).hostname.replace(/^www\./, '')
const ONLY = new Set(
  (process.env.IMPORT_ONLY || 'categories,pages,posts,events').split(',').map((s) => s.trim()),
)
const LIMIT = process.env.IMPORT_LIMIT ? Number(process.env.IMPORT_LIMIT) : Infinity
const UA = 'JKG-Website-Migration/1.0'

// Seiten, deren Adresse jetzt von der neuen Website selbst belegt ist
const RESERVED_PAGE_SLUGS = new Set([
  'blog',
  'events',
  'news',
  'termine',
  'search',
  'admin',
  'api',
  'next',
  'home',
])

const ctx = { disableRevalidate: true, disableNotifications: true }
const stats = { categories: 0, pages: 0, posts: 0, events: 0, media: 0, redirects: 0, errors: 0 }

const payload: Payload = await getPayload({ config })
const editorConfig = await editorConfigFactory.default({ config: payload.config })

/* ------------------------------------------------------------------ */
/* HTTP                                                                */
/* ------------------------------------------------------------------ */

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function fetchWithRetry(url: string, tries = 3): Promise<Response> {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } })
      if (res.status >= 500 && i < tries) throw new Error(`HTTP ${res.status}`)
      return res
    } catch (err) {
      if (i >= tries) throw err
      await sleep(1000 * i)
    }
  }
}

async function fetchAll<T>(
  endpoint: string,
  params: Record<string, string> = {},
  max = Infinity,
): Promise<T[]> {
  const out: T[] = []
  for (let page = 1; ; page++) {
    const qs = new URLSearchParams({ per_page: '100', page: String(page), ...params })
    const res = await fetchWithRetry(`${WP}/wp-json/wp/v2/${endpoint}?${qs}`)
    if (res.status === 400) break // Seite hinter dem Ende
    if (!res.ok) throw new Error(`${endpoint}: HTTP ${res.status}`)
    const items = (await res.json()) as T[]
    out.push(...items)
    const totalPages = Number(res.headers.get('x-wp-totalpages') || 1)
    if (page >= totalPages || out.length >= max) break
  }
  return out.slice(0, max === Infinity ? undefined : max)
}

/* ------------------------------------------------------------------ */
/* Hilfen                                                              */
/* ------------------------------------------------------------------ */

const decode = (htmlText: string) => {
  const dom = new JSDOM(`<!DOCTYPE html><body>${htmlText}`)
  return (dom.window.document.body.textContent || '').trim()
}

const wpPath = (link: string) => {
  try {
    const u = new URL(link)
    return decodeURIComponent(u.pathname).replace(/\/+$/, '') || '/'
  } catch {
    return link
  }
}

const isWpUrl = (href: string) => {
  try {
    return new URL(href, WP).hostname.replace(/^www\./, '') === WP_HOST
  } catch {
    return false
  }
}

async function upsert<T extends 'categories' | 'pages' | 'posts' | 'events'>(
  collection: T,
  wpId: number,
  data: Record<string, unknown>,
): Promise<number> {
  const existing = await payload.find({
    collection,
    where: { wpId: { equals: wpId } },
    limit: 1,
    depth: 0,
    draft: collection !== 'categories',
  })
  if (existing.docs[0]) {
    const doc = await payload.update({
      collection,
      id: existing.docs[0].id,
      data: data as never,
      context: ctx,
      depth: 0,
    })
    return doc.id as number
  }
  const doc = await payload.create({
    collection,
    data: { ...data, wpId } as never,
    context: ctx,
    depth: 0,
  })
  return doc.id as number
}

async function addRedirect(from: string, to: string) {
  // Nie die Startseite umleiten (alte WP-Startseite hatte den Pfad „/“)
  if (!from || from === '/' || from === to) return
  const exists = await payload.find({
    collection: 'redirects',
    where: { from: { equals: from } },
    limit: 1,
    depth: 0,
  })
  if (exists.docs[0]) return
  await payload.create({
    collection: 'redirects',
    data: { from, to: { type: 'custom', url: to } },
    context: ctx,
  })
  stats.redirects++
}

/* ------------------------------------------------------------------ */
/* Medien                                                              */
/* ------------------------------------------------------------------ */

const mediaCache = new Map<string, { id: number; url: string } | null>()

/** „bild-1024x768.jpg“ → „bild.jpg“ (WordPress-Originalgröße) */
const originalOf = (src: string) =>
  src.replace(/-\d{2,5}x\d{2,5}(?=\.[a-z0-9]+(\?.*)?$)/i, '').replace(/-scaled(?=\.)/, '')

async function importMedia(src: string, alt = ''): Promise<{ id: number; url: string } | null> {
  if (!src) return null
  const absolute = new URL(src, WP).toString()
  const key = originalOf(absolute)
  if (mediaCache.has(key)) return mediaCache.get(key)!

  const existing = await payload.find({
    collection: 'media',
    where: { wpSource: { equals: key } },
    limit: 1,
    depth: 0,
  })
  if (existing.docs[0]) {
    const hit = { id: existing.docs[0].id, url: existing.docs[0].url || '' }
    mediaCache.set(key, hit)
    return hit
  }

  try {
    let res = await fetchWithRetry(key)
    if (!res.ok && key !== absolute) res = await fetchWithRetry(absolute)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = Buffer.from(await res.arrayBuffer())
    const mimetype = (res.headers.get('content-type') || 'application/octet-stream')
      .split(';')[0]!
      .trim()
    const rawName = decodeURIComponent(new URL(key).pathname.split('/').pop() || 'datei')
    const dot = rawName.lastIndexOf('.')
    const name =
      dot > 0
        ? `${toSlug(rawName.slice(0, dot)) || 'datei'}${rawName.slice(dot).toLowerCase()}`
        : toSlug(rawName)

    const doc = await payload.create({
      collection: 'media',
      data: { alt: alt.slice(0, 250), wpSource: key },
      file: { data, mimetype, name, size: data.length },
      context: ctx,
      depth: 0,
    })
    stats.media++
    const hit = { id: doc.id, url: doc.url || '' }
    mediaCache.set(key, hit)
    return hit
  } catch (err) {
    payload.logger.warn(`  Medium übersprungen (${(err as Error).message}): ${key}`)
    mediaCache.set(key, null)
    return null
  }
}

/* ------------------------------------------------------------------ */
/* HTML → Lexical                                                      */
/* ------------------------------------------------------------------ */

const GALLERY_SELECTOR = [
  '.wp-block-gallery',
  '.blocks-gallery-grid',
  '[class*="coblocks-gallery"]',
  '.wp-block-uagb-image-gallery',
  '.gallery',
].join(',')

const DOC_EXT = /\.(pdf|docx?|xlsx?|pptx?|odt|ods|odp|zip|mp3|mp4)(\?.*)?$/i

const imgSrc = (img: Element) => {
  const picture = img.closest('picture')
  const source = picture?.querySelector('source[srcset]')?.getAttribute('srcset')?.split(/\s+/)[0]
  return (
    img.getAttribute('data-full-url') ||
    img.getAttribute('data-orig-file') ||
    source ||
    img.getAttribute('src') ||
    ''
  )
}

type LexNode = { type: string; children?: LexNode[]; text?: string; [k: string]: unknown }

const textOf = (n: LexNode): string => n.text ?? (n.children || []).map(textOf).join('')
const norm = (t: string) => t.replace(/\s+/g, ' ').trim().toLowerCase()

/** Viele WP-Seiten wiederholen den Titel als erste Überschrift – den zeigt schon der Seitenkopf. */
function dropLeadingTitle(root: LexNode, title: string) {
  const first = root.children?.[0]
  if (
    first?.type === 'heading' &&
    norm(textOf(first)) === norm(title) &&
    root.children!.length > 1
  ) {
    root.children!.shift()
  }
}

/**
 * Bereinigt WordPress-HTML, lädt Bilder/Dokumente hoch und ersetzt sie durch Platzhalter,
 * die nach der Umwandlung durch echte Upload-Knoten bzw. Galerie-Blöcke ersetzt werden.
 */
async function prepareHtml(html: string) {
  const dom = new JSDOM(`<!DOCTYPE html><body>${html}</body>`)
  const doc = dom.window.document
  const body = doc.body
  const imageIds: number[] = []

  body
    .querySelectorAll('script, style, noscript, svg, button, form, input, select, textarea')
    .forEach((el) => el.remove())

  const marker = (text: string) => {
    const p = doc.createElement('p')
    p.textContent = text
    return p
  }

  // Galerien (äußerste zuerst)
  for (const gallery of Array.from(body.querySelectorAll(GALLERY_SELECTOR))) {
    if (!gallery.isConnected || gallery.parentElement?.closest(GALLERY_SELECTOR)) continue
    const ids: number[] = []
    for (const img of Array.from(gallery.querySelectorAll('img'))) {
      const m = await importMedia(imgSrc(img), img.getAttribute('alt') || '')
      if (m && !ids.includes(m.id)) ids.push(m.id)
    }
    imageIds.push(...ids)
    gallery.replaceWith(
      ids.length ? marker(`@@GALLERY:${ids.join(',')}@@`) : doc.createTextNode(''),
    )
  }

  // Einzelbilder
  for (const img of Array.from(body.querySelectorAll('img'))) {
    if (!img.isConnected) continue
    const m = await importMedia(imgSrc(img), img.getAttribute('alt') || '')
    const figure = img.closest('figure')
    const caption = figure?.querySelector('figcaption')?.textContent?.trim()
    if (!m) {
      ;(figure || img).remove()
      continue
    }
    imageIds.push(m.id)
    const replacement = doc.createDocumentFragment()
    replacement.append(marker(`@@MEDIA:${m.id}@@`))
    if (caption) {
      const cap = doc.createElement('p')
      const em = doc.createElement('em')
      em.textContent = caption
      cap.append(em)
      replacement.append(cap)
    }
    const target = figure || (img.parentElement?.tagName === 'A' ? img.parentElement : img)
    // Bild in einem Absatz: Platzhalter hinter den Absatz setzen
    const para = target.closest('p')
    if (para && para !== target) {
      para.after(replacement)
      target.remove()
    } else {
      target.replaceWith(replacement)
    }
  }

  // WordPress-„Datei“-Blöcke (PDF-Vorschau + Button) → ein einziger Download-Link
  for (const block of Array.from(body.querySelectorAll('.wp-block-file'))) {
    const a = Array.from(block.querySelectorAll('a[href]')).find((x) =>
      DOC_EXT.test(x.getAttribute('href') || ''),
    )
    const href =
      a?.getAttribute('href') || block.querySelector('object')?.getAttribute('data') || ''
    const label = (
      block.querySelector('a:not(.wp-block-file__button)')?.textContent ||
      a?.textContent ||
      'Datei'
    ).trim()
    const m = href ? await importMedia(href, label) : null
    const p = doc.createElement('p')
    if (m || href) {
      const link = doc.createElement('a')
      link.href = m?.url || href
      link.textContent = `📄 ${label} (herunterladen)`
      p.append(link)
    }
    block.replaceWith(p)
  }

  // Eingebettete Videos & Karten → datenschutzfreundlicher Link
  for (const iframe of Array.from(body.querySelectorAll('iframe, object, embed'))) {
    let src = iframe.getAttribute('src') || iframe.getAttribute('data') || ''
    if (isWpUrl(src) && DOC_EXT.test(src)) {
      const m = await importMedia(src)
      if (m) src = m.url
    }
    const yt = src.match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]+)/)
    if (yt) src = `https://www.youtube.com/watch?v=${yt[1]}`
    const p = doc.createElement('p')
    if (src) {
      const a = doc.createElement('a')
      a.href = src
      a.textContent = yt ? '▶ Video auf YouTube ansehen' : 'Externen Inhalt öffnen'
      p.append(a)
    }
    ;(iframe.closest('figure') || iframe).replaceWith(p)
  }

  // Links ohne gültiges Ziel (Anker, leer, javascript:) zu normalem Text auspacken
  for (const a of Array.from(body.querySelectorAll('a'))) {
    const href = (a.getAttribute('href') || '').trim()
    if (
      !href ||
      href === '#' ||
      /^javascript:/i.test(href) ||
      !/^(https?:|mailto:|tel:|\/|#.)/i.test(href)
    ) {
      a.replaceWith(...Array.from(a.childNodes))
    }
  }

  // Links: Dokumente übernehmen, interne Links relativ machen
  for (const a of Array.from(body.querySelectorAll('a[href]'))) {
    const href = a.getAttribute('href') || ''
    if (!isWpUrl(href)) continue
    if (/\/wp-content\/uploads\//.test(href) && DOC_EXT.test(href)) {
      const m = await importMedia(href, a.textContent?.trim() || '')
      if (m) a.setAttribute('href', m.url)
      continue
    }
    const u = new URL(href, WP)
    a.setAttribute('href', (u.pathname.replace(/\/+$/, '') || '/') + u.search + u.hash)
  }

  // Überschriften auf h2–h4 normalisieren
  for (const el of Array.from(body.querySelectorAll('h1, h5, h6'))) {
    const level = el.tagName === 'H1' ? 'h2' : 'h4'
    const n = doc.createElement(level)
    n.innerHTML = el.innerHTML
    el.replaceWith(n)
  }

  // Leere Absätze entfernen
  for (const p of Array.from(body.querySelectorAll('p'))) {
    if (!p.textContent?.trim() && !p.querySelector('a')) p.remove()
  }

  return { html: body.innerHTML, imageIds }
}

const uploadNode = (id: number): LexNode => ({
  type: 'upload',
  relationTo: 'media',
  value: id,
  fields: null,
  format: '',
  version: 3,
})

const galleryNode = (ids: number[]): LexNode => ({
  type: 'block',
  fields: {
    id: crypto.randomUUID().replace(/-/g, '').slice(0, 24),
    blockName: '',
    blockType: 'gallery',
    images: ids,
    columns: '3',
  },
  format: '',
  version: 2,
})

/** Ersetzt Platzhalter-Absätze durch Upload-Knoten bzw. Galerie-Blöcke. */
function replaceMarkers(children: LexNode[], allowGalleryBlock: boolean): LexNode[] {
  const out: LexNode[] = []
  for (const node of children) {
    const text = (node.children || []).map((c) => c.text || '').join('')
    const parts = text.split(/(@@(?:MEDIA|GALLERY):[\d,]+@@)/).filter((s) => s.trim())
    if (node.type !== 'paragraph' || !/@@(MEDIA|GALLERY):/.test(text)) {
      out.push(node)
      continue
    }
    for (const part of parts) {
      const media = part.match(/^@@MEDIA:(\d+)@@$/)
      const gallery = part.match(/^@@GALLERY:([\d,]+)@@$/)
      if (media) out.push(uploadNode(Number(media[1])))
      else if (gallery) {
        const ids = gallery[1]!.split(',').map(Number)
        if (allowGalleryBlock) out.push(galleryNode(ids))
        else out.push(...ids.map(uploadNode))
      } else {
        out.push({
          ...node,
          children: [
            {
              type: 'text',
              text: part,
              format: 0,
              detail: 0,
              mode: 'normal',
              style: '',
              version: 1,
            },
          ],
        })
      }
    }
  }
  return out
}

async function htmlToLexical(html: string, { allowGalleryBlock }: { allowGalleryBlock: boolean }) {
  const prepared = await prepareHtml(html)
  const state = convertHTMLToLexical({ editorConfig, html: prepared.html, JSDOM })
  const root = state.root as unknown as LexNode
  root.children = replaceMarkers(root.children || [], allowGalleryBlock)
  if (root.children.length === 0) {
    root.children = [
      {
        type: 'paragraph',
        children: [],
        direction: null,
        format: '',
        indent: 0,
        textFormat: 0,
        version: 1,
      },
    ]
  }
  return { state, imageIds: prepared.imageIds }
}

/* ------------------------------------------------------------------ */
/* Import                                                              */
/* ------------------------------------------------------------------ */

type WPTerm = { id: number; name: string; slug: string; count: number }
type WPContent = {
  id: number
  date_gmt: string
  modified_gmt: string
  slug: string
  link: string
  parent?: number
  menu_order?: number
  title: { rendered: string }
  content: { rendered: string }
  excerpt?: { rendered: string }
  categories?: number[]
}

const categoryMap = new Map<number, number>()

async function importCategories() {
  payload.logger.info('→ Kategorien')
  const terms = await fetchAll<WPTerm>('categories', { _fields: 'id,name,slug,count' })
  const colors = ['orange', 'blue', 'green', 'violet'] as const
  let i = 0
  for (const t of terms) {
    if (t.count === 0) continue
    const id = await upsert('categories', t.id, {
      title: decode(t.name),
      slug: toSlug(decodeURIComponent(t.slug)) || `kategorie-${t.id}`,
      color: colors[i++ % colors.length],
    })
    categoryMap.set(t.id, id)
    stats.categories++
  }
}

async function loadCategoryMap() {
  const all = await payload.find({
    collection: 'categories',
    limit: 1000,
    pagination: false,
    depth: 0,
  })
  for (const c of all.docs) if (c.wpId) categoryMap.set(c.wpId, c.id)
}

async function importPages() {
  payload.logger.info('→ Seiten')
  const pages = await fetchAll<WPContent>('pages', {
    _fields: 'id,date_gmt,modified_gmt,slug,link,parent,menu_order,title,content',
  })
  const byId = new Map(pages.map((p) => [p.id, p]))
  const depth = (p: WPContent): number =>
    p.parent && byId.has(p.parent) ? 1 + depth(byId.get(p.parent)!) : 0
  pages.sort((a, b) => depth(a) - depth(b) || (a.menu_order ?? 0) - (b.menu_order ?? 0))

  const idMap = new Map<number, number>()
  for (const wp of pages) {
    const title = decode(wp.title.rendered) || 'Ohne Titel'
    const slug = toSlug(decodeURIComponent(wp.slug)) || `seite-${wp.id}`
    if (!wp.parent && RESERVED_PAGE_SLUGS.has(slug)) {
      payload.logger.info(`  übersprungen (reservierte Adresse): /${slug}`)
      continue
    }
    try {
      const { state } = await htmlToLexical(wp.content.rendered, { allowGalleryBlock: false })
      dropLeadingTitle(state.root as unknown as LexNode, title)
      const parent = wp.parent ? idMap.get(wp.parent) : undefined
      const id = await upsert('pages', wp.id, {
        title,
        slug,
        parent: parent ?? null,
        _status: 'published',
        publishedAt: `${wp.date_gmt}Z`,
        hero: {
          type: 'lowImpact',
          richText: {
            root: {
              type: 'root',
              direction: 'ltr',
              format: '',
              indent: 0,
              version: 1,
              children: [
                {
                  type: 'heading',
                  tag: 'h1',
                  direction: 'ltr',
                  format: '',
                  indent: 0,
                  version: 1,
                  children: [
                    {
                      type: 'text',
                      text: title,
                      format: 0,
                      detail: 0,
                      mode: 'normal',
                      style: '',
                      version: 1,
                    },
                  ],
                },
              ],
            },
          },
        },
        layout: [{ blockType: 'content', columns: [{ size: 'full', richText: state }] }],
      })
      idMap.set(wp.id, id)
      stats.pages++

      // Neue Adresse weicht ab (z. B. Umlaute im Slug)? → Weiterleitung
      const doc = await payload.findByID({ collection: 'pages', id, depth: 0, draft: true })
      const newPath = doc.breadcrumbs?.at(-1)?.url || `/${slug}`
      const oldPath = wpPath(wp.link)
      if (oldPath !== newPath) await addRedirect(oldPath, newPath)
      payload.logger.info(`  ✓ ${newPath}`)
    } catch (err) {
      stats.errors++
      payload.logger.error(`  ✗ Seite ${wp.id} „${title}“: ${(err as Error).message}`)
    }
  }
}

/**
 * Seit Mitte 2025 stehen Termine auf der alten Seite nur noch im Beitragstext. Für die bei der
 * Migration noch anstehenden Termine hier einmalig das Feld „Termin“ füllen – daraus entstehen
 * automatisch die Kalendereinträge. Feste Zeilen-IDs, damit ein erneuter Import nichts verdoppelt.
 */
type AnnouncedDate = {
  start: string
  end?: string
  allDay?: boolean
  location?: string
  title?: string
  highlight?: boolean
}
const ANNOUNCED_DATES: Record<number, AnnouncedDate[]> = {
  18994: [
    {
      start: '2026-12-11T16:30:00+01:00',
      location: 'St. Markuskirche Chemnitz (Sonnenberg)',
      title: 'Weihnachtskonzert',
      highlight: true,
    },
    {
      start: '2026-12-11T19:00:00+01:00',
      location: 'St. Markuskirche Chemnitz (Sonnenberg)',
      title: 'Weihnachtskonzert',
      highlight: true,
    },
  ],
  19013: [
    {
      start: '2026-12-10T00:00:00+01:00',
      allDay: true,
      title: 'Bewerbungsschluss MINT-EC-Camps 2027',
    },
  ],
  18737: [
    {
      start: '2026-10-28T15:00:00+01:00',
      end: '2026-10-28T16:00:00+01:00',
      location: 'JKG, Humboldtplatz 1',
      title: 'Schülerakademie Klasse 4: Biologie / Physik',
    },
    {
      start: '2026-11-25T15:00:00+01:00',
      end: '2026-11-25T16:00:00+01:00',
      location: 'JKG, Humboldtplatz 1',
      title: 'Schülerakademie Klasse 4: Physik / Biologie',
    },
    {
      start: '2026-12-09T15:00:00+01:00',
      end: '2026-12-09T16:00:00+01:00',
      location: 'JKG, Humboldtplatz 1',
      title: 'Schülerakademie Klasse 4: Mathematik / Chemie',
    },
    {
      start: '2027-01-13T15:00:00+01:00',
      end: '2027-01-13T16:00:00+01:00',
      location: 'JKG, Humboldtplatz 1',
      title: 'Schülerakademie Klasse 4: Chemie / Mathematik',
    },
    {
      start: '2027-01-29T00:00:00+01:00',
      allDay: true,
      location: 'JKG, Humboldtplatz 1',
      title: 'Abend der offenen Tür',
      highlight: true,
    },
  ],
}
const announcedDates = (wpId: number) =>
  ANNOUNCED_DATES[wpId]?.map((d, i) => ({
    id: `wp${wpId}-${i}`,
    startDate: new Date(d.start).toISOString(),
    endDate: d.end ? new Date(d.end).toISOString() : null,
    allDay: Boolean(d.allDay),
    location: d.location ?? null,
    title: d.title ?? null,
    highlight: Boolean(d.highlight),
  }))

async function importPosts() {
  payload.logger.info(`→ News-Beiträge${LIMIT !== Infinity ? ` (nur die neuesten ${LIMIT})` : ''}`)
  if (categoryMap.size === 0) await loadCategoryMap()
  const posts = await fetchAll<WPContent>(
    'posts',
    {
      _fields: 'id,date_gmt,modified_gmt,slug,link,title,content,excerpt,categories',
      orderby: 'date',
      order: 'desc',
    },
    LIMIT,
  )

  let n = 0
  for (const wp of posts) {
    n++
    const title = decode(wp.title.rendered) || 'Ohne Titel'
    const decodedSlug = decodeURIComponent(wp.slug)
    const slug = toSlug(decodedSlug) || `beitrag-${wp.id}`
    try {
      const { state, imageIds } = await htmlToLexical(wp.content.rendered, {
        allowGalleryBlock: true,
      })
      const heroImage = imageIds[0] ?? null
      // Erstes Bild nicht doppelt zeigen, wenn der Beitrag damit beginnt.
      // Besteht der Beitrag nur aus dem Bild (Plakat, Aushang), bleibt es im Text.
      const rootChildren = (state.root as unknown as LexNode).children || []
      if (
        heroImage &&
        rootChildren.length > 1 &&
        rootChildren[0]?.type === 'upload' &&
        rootChildren[0].value === heroImage
      )
        rootChildren.shift()

      const excerpt = decode(wp.excerpt?.rendered || '')
        .replace(/\s*\[…\]|\s*\[&hellip;\]|\s*\[\.\.\.\]/g, '…')
        .slice(0, 300)

      await upsert('posts', wp.id, {
        title,
        slug,
        _status: 'published',
        reviewStatus: 'freigegeben',
        publishedAt: `${wp.date_gmt}Z`,
        excerpt,
        heroImage,
        content: state,
        categories: (wp.categories || []).map((c) => categoryMap.get(c)).filter(Boolean),
        ...(ANNOUNCED_DATES[wp.id] ? { eventDates: announcedDates(wp.id) } : {}),
      })
      stats.posts++
      if (slug !== decodedSlug) await addRedirect(`/news/${decodedSlug}`, `/news/${slug}`)
      if (n % 10 === 0 || n === posts.length) payload.logger.info(`  ${n}/${posts.length} Beiträge`)
    } catch (err) {
      stats.errors++
      payload.logger.error(`  ✗ Beitrag ${wp.id} „${title}“: ${(err as Error).message}`)
    }
  }
}

/* ------------------------------------------------------------------ */
/* Termine (Plugin „The Events Calendar“)                              */
/* ------------------------------------------------------------------ */

type TribeEvent = {
  id: number
  slug: string
  url: string
  title: string
  description: string
  excerpt: string
  utc_start_date: string
  utc_end_date: string
  all_day: boolean
  image: { url: string } | false
  venue: { venue?: string; address?: string } | unknown[]
}

async function importEvents() {
  payload.logger.info('→ Termine (alter Kalender)')
  const events: TribeEvent[] = []
  for (let page = 1; ; page++) {
    const qs = new URLSearchParams({
      per_page: '50',
      page: String(page),
      start_date: '2000-01-01',
      end_date: '2100-01-01',
    })
    const res = await fetchWithRetry(`${WP}/wp-json/tribe/events/v1/events?${qs}`)
    if (!res.ok) break
    const json = (await res.json()) as { events: TribeEvent[]; total_pages: number }
    events.push(...json.events)
    if (page >= json.total_pages) break
  }

  for (const wp of events) {
    const title = decode(wp.title) || 'Termin'
    try {
      const venue = !Array.isArray(wp.venue) && wp.venue ? wp.venue : null
      const location =
        [decode(venue?.venue || ''), decode(venue?.address || '')].filter(Boolean).join(', ') ||
        null
      const image = wp.image ? await importMedia(wp.image.url, title) : null
      const { state } = await htmlToLexical(wp.description || '', { allowGalleryBlock: false })
      const summary = decode(wp.excerpt || wp.description || '')
        .replace(/\s+/g, ' ')
        .trim()
      const slug = `${toSlug(title).slice(0, 90)}-${wp.utc_start_date.slice(0, 10)}`
      const toIso = (utc: string) => new Date(`${utc.replace(' ', 'T')}Z`).toISOString()

      await upsert('events', wp.id, {
        title,
        slug,
        startDate: toIso(wp.utc_start_date),
        endDate: wp.utc_end_date ? toIso(wp.utc_end_date) : null,
        allDay: wp.all_day,
        location,
        summary: summary.length > 240 ? `${summary.slice(0, 237).trimEnd()}…` : summary || null,
        content: state,
        image: image?.id ?? null,
        _status: 'published',
        reviewStatus: 'freigegeben',
      })
      stats.events++
      await addRedirect(new URL(wp.url).pathname.replace(/\/$/, ''), `/termine/${slug}`)
    } catch (err) {
      stats.errors++
      payload.logger.error(`  ✗ Termin ${wp.id} „${title}“: ${(err as Error).message}`)
    }
  }
  payload.logger.info(`  ${stats.events} Termine`)
}

const started = Date.now()
if (ONLY.has('categories')) await importCategories()
if (ONLY.has('pages')) await importPages()
if (ONLY.has('posts')) await importPosts()
if (ONLY.has('events')) await importEvents()

payload.logger.info(
  `Fertig in ${Math.round((Date.now() - started) / 1000)} s: ${stats.categories} Kategorien, ${stats.pages} Seiten, ${stats.posts} Beiträge, ${stats.events} Termine, ${stats.media} neue Medien, ${stats.redirects} Weiterleitungen, ${stats.errors} Fehler`,
)
process.exit(stats.errors > 0 ? 1 : 0)
