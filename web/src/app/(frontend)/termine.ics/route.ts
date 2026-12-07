import configPromise from '@payload-config'
import { getPayload, type Where } from 'payload'

import { getServerSideURL } from '@/utilities/getURL'
import { eventPath } from '@/utilities/paths'

/**
 * iCalendar-Feed aller veröffentlichten Termine (RFC 5545).
 * Abonnierbar unter webcal://<domain>/termine.ics – einzelner Termin mit ?id=<id>.
 */
export const dynamic = 'force-dynamic'

const escapeText = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** Zeilen > 75 Oktette umbrechen (Fortsetzungszeilen beginnen mit Leerzeichen). */
const fold = (line: string) => {
  const bytes = Buffer.from(line, 'utf8')
  if (bytes.length <= 75) return line
  const parts: string[] = []
  let current = ''
  for (const ch of line) {
    if (Buffer.byteLength(current + ch, 'utf8') > (parts.length === 0 ? 75 : 74)) {
      parts.push(current)
      current = ch
    } else {
      current += ch
    }
  }
  parts.push(current)
  return parts.join('\r\n ')
}

const utcStamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

/** Kalenderdatum in Berlin als YYYYMMDD */
const berlinDate = (d: Date) =>
  d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }).replace(/-/g, '')

const nextDay = (yyyymmdd: string) => {
  const d = new Date(`${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10).replace(/-/g, '')
}

export async function GET(request: Request) {
  const payload = await getPayload({ config: configPromise })
  const id = new URL(request.url).searchParams.get('id')
  if (id !== null && !/^\d+$/.test(id)) return new Response('Ungültige ID', { status: 400 })

  const since = new Date()
  since.setDate(since.getDate() - 60)

  const where: Where = id
    ? { id: { equals: Number(id) } }
    : { or: [{ startDate: { greater_than_equal: since.toISOString() } }, { endDate: { greater_than_equal: since.toISOString() } }] }

  const events = await payload.find({
    collection: 'events',
    where,
    sort: 'startDate',
    limit: 500,
    pagination: false,
    depth: 0,
    overrideAccess: false,
    select: {
      title: true,
      slug: true,
      startDate: true,
      endDate: true,
      allDay: true,
      location: true,
      summary: true,
      updatedAt: true,
    },
  })

  const site = getServerSideURL()
  const host = new URL(site).hostname
  const now = utcStamp(new Date())

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Johannes-Kepler-Gymnasium Chemnitz//Website//DE',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:JKG Chemnitz – Termine',
    'X-WR-TIMEZONE:Europe/Berlin',
    'REFRESH-INTERVAL;VALUE=DURATION:PT6H',
  ]

  for (const e of events.docs) {
    const start = new Date(e.startDate)
    const end = e.endDate ? new Date(e.endDate) : null
    lines.push('BEGIN:VEVENT')
    lines.push(`UID:event-${e.id}@${host}`)
    lines.push(`DTSTAMP:${now}`)
    lines.push(`LAST-MODIFIED:${utcStamp(new Date(e.updatedAt))}`)
    if (e.allDay) {
      const s = berlinDate(start)
      lines.push(`DTSTART;VALUE=DATE:${s}`)
      lines.push(`DTEND;VALUE=DATE:${nextDay(end ? berlinDate(end) : s)}`)
    } else {
      lines.push(`DTSTART:${utcStamp(start)}`)
      // Ohne Ende: 1 Stunde annehmen
      lines.push(`DTEND:${utcStamp(end ?? new Date(start.getTime() + 60 * 60 * 1000))}`)
    }
    lines.push(`SUMMARY:${escapeText(e.title)}`)
    if (e.location) lines.push(`LOCATION:${escapeText(e.location)}`)
    if (e.summary) lines.push(`DESCRIPTION:${escapeText(e.summary)}`)
    lines.push(`URL:${site}${eventPath(e.slug)}`)
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR')

  return new Response(lines.map(fold).join('\r\n') + '\r\n', {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `inline; filename="${id ? 'termin' : 'jkg-termine'}.ics"`,
      'Cache-Control': 'public, max-age=900',
    },
  })
}
