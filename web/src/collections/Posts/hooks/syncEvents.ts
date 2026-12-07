import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'

import type { Post } from '../../../payload-types'
import { toSlug } from '@/utilities/slugify'

/*
 * Termine werden nur einmal gepflegt: im Beitrag (Feld „Termin“). Beim Veröffentlichen
 * entstehen daraus automatisch Kalendereinträge; Änderungen und Löschungen ziehen mit.
 * Von Hand angelegte Termine (ohne `sourceRow`) bleiben unberührt.
 */

type Row = NonNullable<Post['eventDates']>[number]

const linkedEvents = (req: PayloadRequest, postId: number) =>
  req.payload.find({
    collection: 'events',
    where: { and: [{ relatedPost: { equals: postId } }, { sourceRow: { exists: true } }] },
    limit: 100,
    depth: 0,
    pagination: false,
    req,
  })

/** Eindeutige, lesbare Adresse: titel-2026-12-11 bzw. titel-2026-12-11-1630 (Ortszeit) */
const eventSlug = (title: string, row: Row) => {
  const d = new Date(row.startDate)
  const part = (opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', ...opts }).format(d)
  const date = `${part({ year: 'numeric' })}-${part({ month: '2-digit' })}-${part({ day: '2-digit' })}`
  const time = row.allDay
    ? ''
    : `-${part({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).replace(':', '')}`
  return `${toSlug(title).slice(0, 90)}-${date}${time}`
}

const heroId = (img: Post['heroImage']) => (img && typeof img === 'object' ? img.id : img) ?? null

export const syncPostEvents: CollectionAfterChangeHook<Post> = async ({ doc, req, context }) => {
  // Entwürfe und Autosaves ändern den Kalender nicht – erst die veröffentlichte Fassung zählt
  if (doc._status !== 'published' || context.skipEventSync) return doc

  const rows = (doc.eventDates ?? []).filter((r): r is Row & { id: string } =>
    Boolean(r.startDate && r.id),
  )
  const existing = await linkedEvents(req, doc.id)
  const byRow = new Map(existing.docs.map((e) => [e.sourceRow, e]))
  const ctx = { ...context, disableNotifications: true }

  // Im Beitrag entfernte Termine zuerst aus dem Kalender nehmen (gibt ihre Adressen frei)
  const keep = new Set(rows.map((r) => r.id))
  for (const event of existing.docs) {
    if (!keep.has(event.sourceRow!)) {
      await req.payload.delete({ collection: 'events', id: event.id, req, context: ctx })
    }
  }

  for (const row of rows) {
    const title = row.title?.trim() || doc.title
    const data = {
      title,
      slug: eventSlug(title, row),
      startDate: row.startDate,
      endDate: row.endDate || null,
      allDay: Boolean(row.allDay),
      location: row.location || null,
      summary: doc.excerpt ? doc.excerpt.slice(0, 240) : null,
      image: heroId(doc.heroImage),
      highlight: Boolean(row.highlight),
      relatedPost: doc.id,
      sourceRow: row.id,
      reviewStatus: 'freigegeben' as const,
      _status: 'published' as const,
    }
    const current = byRow.get(row.id)
    if (current) {
      await req.payload.update({
        collection: 'events',
        id: current.id,
        data,
        req,
        context: ctx,
        depth: 0,
      })
    } else {
      await req.payload.create({ collection: 'events', data, req, context: ctx, depth: 0 })
    }
  }

  return doc
}

export const deletePostEvents: CollectionAfterDeleteHook<Post> = async ({ doc, req, context }) => {
  const existing = await linkedEvents(req, doc.id)
  for (const event of existing.docs) {
    await req.payload.delete({
      collection: 'events',
      id: event.id,
      req,
      context: { ...context, disableNotifications: true },
    })
  }
  return doc
}
