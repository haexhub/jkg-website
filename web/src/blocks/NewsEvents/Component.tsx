import Link from 'next/link'
import React from 'react'

import type { NewsEventsBlock as Props } from '@/payload-types'

import { Card } from '@/components/Card'
import { EventItem } from '@/components/EventItem'
import { EVENTS_BASE, NEWS_BASE } from '@/utilities/paths'
import { getLatestPosts, getUpcomingEvents } from '@/utilities/queries'
import { cn } from '@/utilities/ui'

export const SectionHead: React.FC<{
  kicker?: string | null
  heading?: string | null
  moreHref?: string
  moreLabel?: string
  dark?: boolean
}> = ({ kicker, heading, moreHref, moreLabel, dark }) => (
  <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
    <div>
      {kicker && (
        <p
          className={cn(
            'flex items-center gap-3 text-[13px] font-semibold tracking-[0.14em] uppercase',
            dark ? 'text-sun' : 'text-brand-700',
          )}
        >
          <span aria-hidden="true" className={cn('h-px w-8', dark ? 'bg-sun' : 'bg-sun-600')} />
          {kicker}
        </p>
      )}
      {heading && (
        <h2
          className={cn(
            'mt-3 font-serif text-[clamp(30px,3.6vw,46px)] leading-[1.08] font-semibold tracking-[-0.02em]',
            dark ? 'text-white' : 'text-ink',
          )}
        >
          {heading}
        </h2>
      )}
    </div>
    {moreHref && (
      <Link
        href={moreHref}
        className={cn(
          'font-semibold whitespace-nowrap underline decoration-2 underline-offset-[6px]',
          dark ? 'text-white decoration-sun' : 'text-ink decoration-sun hover:text-brand-700',
        )}
      >
        {moreLabel} →
      </Link>
    )}
  </div>
)

export const NewsEventsBlock: React.FC<Props> = async ({
  kicker,
  heading,
  postsLimit,
  showEvents,
  eventsLimit,
  categories,
}) => {
  const categoryIds = (categories || []).map((c) => (typeof c === 'object' ? c.id : c))
  const [posts, events] = await Promise.all([
    getLatestPosts({ limit: postsLimit || 5, categories: categoryIds }),
    showEvents ? getUpcomingEvents({ limit: eventsLimit || 5 }) : Promise.resolve(null),
  ])

  return (
    <section className="py-16 md:py-24">
      <div className="container">
        <SectionHead kicker={kicker} heading={heading} moreHref={NEWS_BASE} moreLabel="Alle Beiträge" />
        <div className={cn('grid gap-12', showEvents && 'lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)] lg:gap-14')}>
          <div className="grid gap-6 md:grid-cols-2">
            {posts.docs.length === 0 && <p className="text-muted-foreground">Noch keine Beiträge.</p>}
            {posts.docs.map((post, i) => (
              <Card key={post.id} doc={post} feature={i === 0} />
            ))}
          </div>

          {events && (
            <aside aria-label="Nächste Termine" className="h-fit border-t-2 border-ink pt-5 lg:sticky lg:top-28">
              <h3 className="mb-2 font-serif text-[24px] font-semibold text-ink">Nächste Termine</h3>
              {events.docs.length === 0 ? (
                <p className="border-y border-line py-5 text-[15px] text-muted-foreground">Aktuell sind keine Termine eingetragen.</p>
              ) : (
                <div className="divide-y divide-line border-y border-line">
                  {events.docs.map((event) => (
                    <EventItem key={event.id} event={event} />
                  ))}
                </div>
              )}
              <Link
                href={EVENTS_BASE}
                className="mt-4 inline-block font-semibold text-ink underline decoration-sun decoration-2 underline-offset-[6px] hover:text-brand-700"
              >
                Alle Termine & Kalender abonnieren →
              </Link>
            </aside>
          )}
        </div>
      </div>
    </section>
  )
}
