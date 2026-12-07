import type { Metadata } from 'next/types'
import React from 'react'
import { CalendarPlusIcon } from 'lucide-react'

import { EventItem } from '@/components/EventItem'
import { LowImpactHero } from '@/heros/LowImpact'
import { getServerSideURL } from '@/utilities/getURL'
import { getUpcomingEvents } from '@/utilities/queries'

const TZ = 'Europe/Berlin'

export default async function TerminePage() {
  const events = await getUpcomingEvents({ limit: 200 })

  // Nach Monat gruppieren
  const groups = new Map<string, typeof events.docs>()
  for (const event of events.docs) {
    const key = new Date(event.startDate).toLocaleDateString('de-DE', { month: 'long', year: 'numeric', timeZone: TZ })
    groups.set(key, [...(groups.get(key) ?? []), event])
  }

  const icsUrl = `${getServerSideURL()}/termine.ics`
  const webcalUrl = icsUrl.replace(/^https?:/, 'webcal:')

  return (
    <div className="pb-16">
      <LowImpactHero eyebrow="Aktuelles">
        <h1 className="mt-2 text-[clamp(32px,4.4vw,52px)] leading-[1.08] font-serif font-semibold tracking-[-0.02em] text-ink">
          Termine
        </h1>
        <p className="mt-4 text-lg text-ink-2">Konzerte, Elternabende, Projekttage und alles, was ansteht.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={webcalUrl}
            className="inline-flex h-12 items-center gap-2 rounded bg-brand px-6 text-[15px] font-semibold text-white hover:bg-brand-700"
          >
            <CalendarPlusIcon className="size-5" /> Kalender abonnieren
          </a>
          <a
            href="/termine.ics"
            className="inline-flex h-12 items-center rounded border border-ink/25 bg-white px-6 text-[15px] font-semibold text-ink hover:border-ink"
          >
            iCal-Datei herunterladen
          </a>
        </div>
      </LowImpactHero>

      <div className="container mt-10 max-w-[52rem]!">
        {events.docs.length === 0 && <p className="text-muted-foreground">Aktuell sind keine Termine eingetragen.</p>}
        {[...groups.entries()].map(([month, list]) => (
          <section key={month} className="mb-10">
            <h2 className="mb-2 text-xl font-bold tracking-tight text-ink">{month}</h2>
            <div className="divide-y divide-line rounded-sm border border-line bg-white px-5">
              {list.map((event) => (
                <EventItem key={event.id} event={event} showSummary />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

export function generateMetadata(): Metadata {
  return { title: 'Termine | Johannes-Kepler-Gymnasium Chemnitz' }
}
