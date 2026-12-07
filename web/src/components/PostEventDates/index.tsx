import Link from 'next/link'
import React from 'react'

import type { Post } from '@/payload-types'

import { DateBadge } from '@/components/EventItem'
import { formatEventRange } from '@/utilities/formatDateTime'
import { EVENTS_BASE } from '@/utilities/paths'

/** Termine aus dem Feld „Termin“ eines Beitrags – dieselben Daten, die im Kalender stehen */
export const PostEventDates: React.FC<{ post: Post; className?: string }> = ({
  post,
  className,
}) => {
  const dates = (post.eventDates ?? []).filter((d) => d.startDate)
  if (dates.length === 0) return null

  return (
    <aside className={className} aria-label="Termine">
      <ul className="divide-y divide-line rounded-md border border-line bg-white">
        {dates.map((d) => (
          <li key={d.id} className="flex items-center gap-4 px-4 py-3">
            <DateBadge date={d.startDate} highlight={d.highlight} />
            <div className="min-w-0">
              <p className="font-semibold text-ink">{d.title || post.title}</p>
              <p className="text-[15px] text-ink-2">
                {formatEventRange(d)}
                {d.location && ` · ${d.location}`}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <Link
        href={EVENTS_BASE}
        className="mt-2 inline-block text-[14px] font-semibold text-brand-700 underline decoration-sun decoration-2 underline-offset-4"
      >
        Alle Termine & Kalender abonnieren →
      </Link>
    </aside>
  )
}
