import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { cache } from 'react'
import { ArrowLeftIcon, CalendarIcon, MapPinIcon } from 'lucide-react'

import { DateBadge } from '@/components/EventItem'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { formatEventRange } from '@/utilities/formatDateTime'
import { EVENTS_BASE, postPath } from '@/utilities/paths'

type Args = { params: Promise<{ slug: string }> }

const queryEvent = cache(async (slug: string) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'events',
    draft,
    overrideAccess: draft,
    limit: 1,
    pagination: false,
    depth: 1,
    where: { slug: { equals: slug } },
  })
  return result.docs[0] ?? null
})

export default async function EventPage({ params }: Args) {
  const { slug } = await params
  const event = await queryEvent(decodeURIComponent(slug))
  if (!event) notFound()

  const related = event.relatedPost && typeof event.relatedPost === 'object' ? event.relatedPost : null

  return (
    <article className="container max-w-[52rem]! pt-10 pb-16 md:pt-14">
      <Link href={EVENTS_BASE} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
        <ArrowLeftIcon className="size-4" /> Alle Termine
      </Link>
      <div className="flex items-start gap-5">
        <DateBadge date={event.startDate} highlight={event.highlight} className="mt-1 hidden sm:flex" />
        <div>
          <h1 className="text-[clamp(28px,4vw,46px)] leading-[1.1] font-serif font-semibold tracking-[-0.02em] text-ink">
            {event.title}
          </h1>
          <ul className="mt-4 grid gap-2 text-ink-2">
            <li className="flex items-center gap-2">
              <CalendarIcon className="size-5 text-brand" /> {formatEventRange(event)}
            </li>
            {event.location && (
              <li className="flex items-center gap-2">
                <MapPinIcon className="size-5 text-brand" /> {event.location}
              </li>
            )}
          </ul>
        </div>
      </div>

      {event.image && typeof event.image === 'object' && (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-sm bg-line">
          <Media resource={event.image} fill imgClassName="object-cover" />
        </div>
      )}

      {event.summary && <p className="mt-8 text-lg text-ink-2">{event.summary}</p>}
      {event.content && <RichText data={event.content} enableGutter={false} className="mt-6" />}

      <div className="mt-10 flex flex-wrap gap-3">
        <a
          href={`/termine.ics?id=${event.id}`}
          className="inline-flex h-11 items-center rounded border border-ink/25 bg-white px-5 text-sm font-semibold text-ink hover:border-ink"
        >
          In meinen Kalender eintragen
        </a>
        {related && (
          <Link
            href={postPath(related.slug)}
            className="inline-flex h-11 items-center rounded bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Zum Beitrag: {related.title}
          </Link>
        )}
      </div>
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const event = await queryEvent(decodeURIComponent(slug))
  return {
    title: event ? `${event.title} | Termine | Johannes-Kepler-Gymnasium Chemnitz` : 'Termin',
    description: event?.summary ?? undefined,
  }
}
