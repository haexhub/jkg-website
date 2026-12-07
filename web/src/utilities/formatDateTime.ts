/**
 * Deutsche Datumsformate. Immer in Europe/Berlin – auch wenn der Server in UTC läuft.
 */
const TZ = 'Europe/Berlin'

export const formatDateTime = (timestamp?: string | null): string => {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: TZ,
  })
}

export const formatDateShort = (timestamp?: string | null): string => {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: TZ,
  })
}

export const formatTime = (timestamp?: string | null): string => {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleTimeString('de-DE', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: TZ,
  })
}

/** Für die Kalender-Kachel: { day: '11', month: 'Dez' } */
export const dateBadge = (timestamp: string) => {
  const d = new Date(timestamp)
  return {
    day: d.toLocaleDateString('de-DE', { day: '2-digit', timeZone: TZ }).replace('.', ''),
    month: d.toLocaleDateString('de-DE', { month: 'short', timeZone: TZ }).replace('.', ''),
    weekday: d.toLocaleDateString('de-DE', { weekday: 'long', timeZone: TZ }),
  }
}

type EventLike = { startDate: string; endDate?: string | null; allDay?: boolean | null }

/** „Do., 11. Dezember 2026 · 16:30–19:00 Uhr“ */
export const formatEventRange = ({ startDate, endDate, allDay }: EventLike): string => {
  const dayOpts: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: TZ,
  }
  const start = new Date(startDate)
  const end = endDate ? new Date(endDate) : null
  const startDay = start.toLocaleDateString('de-DE', dayOpts)
  const sameDay = end && end.toLocaleDateString('de-DE', { timeZone: TZ }) === start.toLocaleDateString('de-DE', { timeZone: TZ })

  if (allDay) {
    if (end && !sameDay) return `${startDay} – ${end.toLocaleDateString('de-DE', dayOpts)}`
    return `${startDay} · ganztägig`
  }
  if (end && sameDay) return `${startDay} · ${formatTime(startDate)}–${formatTime(endDate)} Uhr`
  if (end) return `${startDay}, ${formatTime(startDate)} Uhr – ${end.toLocaleDateString('de-DE', dayOpts)}, ${formatTime(endDate)} Uhr`
  return `${startDay} · ${formatTime(startDate)} Uhr`
}
