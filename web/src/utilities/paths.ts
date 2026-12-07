/**
 * Zentrale URL-Logik der Website. Wenn sich ein Pfad ändert, nur hier anpassen.
 */
export const NEWS_BASE = '/news'
export const EVENTS_BASE = '/termine'

export const postPath = (slug?: string | null) => `${NEWS_BASE}/${slug ?? ''}`
export const eventPath = (slug?: string | null) => `${EVENTS_BASE}/${slug ?? ''}`

type PageLike = {
  slug?: string | null
  breadcrumbs?: { url?: string | null }[] | null
}

/** Seiten können verschachtelt sein (z. B. /die-schule/hausordnung). */
export const pagePath = (page?: PageLike | null) => {
  if (!page) return '/'
  if (page.slug === 'home') return '/'
  const crumbs = page.breadcrumbs
  const last = crumbs && crumbs.length > 0 ? crumbs[crumbs.length - 1]?.url : null
  return last || `/${page.slug ?? ''}`
}

type Ref = {
  relationTo: string
  value: unknown
}

/** Pfad für eine Referenz aus einem Link-Feld oder einem Rich-Text-Link. */
export const referencePath = (ref?: Ref | null): string | null => {
  if (!ref || typeof ref.value !== 'object' || ref.value === null) return null
  const doc = ref.value as PageLike
  switch (ref.relationTo) {
    case 'pages':
      return pagePath(doc)
    case 'posts':
      return postPath(doc.slug)
    case 'events':
      return eventPath(doc.slug)
    default:
      return doc.slug ? `/${doc.slug}` : null
  }
}
