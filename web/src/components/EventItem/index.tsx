import Link from 'next/link'
import React from 'react'

import type { Event } from '@/payload-types'

import { cn } from '@/utilities/ui'
import { dateBadge, formatTime } from '@/utilities/formatDateTime'
import { eventPath } from '@/utilities/paths'

export type EventItemData = Pick<Event, 'title' | 'slug' | 'startDate' | 'endDate' | 'allDay' | 'location'> &
  Partial<Pick<Event, 'highlight' | 'summary'>>

export const DateBadge: React.FC<{ date: string; highlight?: boolean | null; className?: string }> = ({
  date,
  highlight,
  className,
}) => {
  const { day, month } = dateBadge(date)
  return (
    <span
      className={cn(
        // Wie ein Abreißkalender: farbiger Kopf, große Tageszahl
        'flex w-[52px] flex-none flex-col items-center border-t-[3px] bg-white pt-1 pb-1.5 leading-none shadow-[0_1px_0_var(--color-line)]',
        highlight ? 'border-planet' : 'border-brand',
        className,
      )}
    >
      <b className="font-serif text-[26px] font-semibold text-ink">{day}</b>
      <span className={cn('mt-1 text-[11px] font-semibold tracking-[0.1em] uppercase', highlight ? 'text-[#a84b0c]' : 'text-brand-700')}>
        {month}
      </span>
    </span>
  )
}

export const EventItem: React.FC<{ event: EventItemData; showSummary?: boolean }> = ({ event, showSummary }) => {
  const meta = [
    event.allDay ? 'ganztägig' : `${formatTime(event.startDate)}${event.endDate ? `–${formatTime(event.endDate)}` : ''} Uhr`,
    event.location,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <Link href={eventPath(event.slug)} className="group flex gap-4 py-4">
      <DateBadge date={event.startDate} highlight={event.highlight} />
      <span className="min-w-0">
        <strong className="block text-[16px] leading-snug font-semibold text-ink decoration-sun decoration-2 underline-offset-4 group-hover:underline">
          {event.title}
        </strong>
        <small className="mt-0.5 block text-[14px] text-muted-foreground">{meta}</small>
        {showSummary && event.summary && <p className="mt-1.5 text-[15px] text-ink-2">{event.summary}</p>}
      </span>
    </Link>
  )
}
