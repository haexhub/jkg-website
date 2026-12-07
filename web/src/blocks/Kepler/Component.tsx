import React from 'react'

import type { KeplerBlock as Props } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { KeplerOrbit } from '@/components/KeplerOrbit'

/** Datum der Server-Darstellung; im Browser läuft die Animation ohnehin ab „jetzt“ los. */
const renderEpoch = () => Date.now()

/** Fester Sternenhimmel (deterministisch, damit Server und Browser dasselbe zeichnen) */
const STARS = (() => {
  let seed = 1609 // Astronomia nova
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  return Array.from({ length: 230 }, (_, i) => ({
    x: Math.round(rand() * 16000) / 10,
    y: Math.round(rand() * 7000) / 10,
    r: Math.round((0.35 + Math.pow(rand(), 3) * 1.25) * 100) / 100,
    o: Math.round((0.25 + rand() * 0.6) * 100) / 100,
    twinkle: i % 17 === 0,
  }))
})()

const Starfield = () => (
  <svg
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 h-full w-full"
    viewBox="0 0 1600 700"
    preserveAspectRatio="xMidYMid slice"
  >
    {STARS.map((s, i) => (
      <circle
        key={i}
        cx={s.x}
        cy={s.y}
        r={s.r}
        fill="#fff"
        opacity={s.o}
        className={s.twinkle ? 'kepler-twinkle' : undefined}
        style={s.twinkle ? { animationDelay: `${(i % 7) * 0.9}s` } : undefined}
      />
    ))}
  </svg>
)

export const KeplerBlock: React.FC<Props> = ({
  kicker,
  quote,
  quoteAuthor,
  text,
  enableLink,
  link,
}) => (
  <section className="relative overflow-hidden bg-night text-white">
    <div
      aria-hidden="true"
      className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_50%,rgba(60,110,170,0.28),transparent_60%)]"
    />
    <Starfield />
    <div className="container relative grid items-center gap-6 py-16 md:py-24 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
      <div>
        {kicker && (
          <p className="flex items-center gap-3 text-[13px] font-semibold tracking-[0.14em] text-sun uppercase">
            <span aria-hidden="true" className="h-px w-8 bg-sun" />
            {kicker}
          </p>
        )}
        <figure className="mt-6">
          <blockquote className="font-serif text-[clamp(28px,3.2vw,42px)] leading-[1.18] font-normal tracking-[-0.01em] italic">
            »{quote}«
          </blockquote>
          {quoteAuthor && (
            <figcaption className="mt-5 text-[15px] font-semibold tracking-wide text-white/80">
              — {quoteAuthor}
            </figcaption>
          )}
        </figure>
        {text && (
          <p className="mt-8 max-w-[34em] text-[16px] leading-relaxed text-white/65">{text}</p>
        )}
        {enableLink && link && (
          <CMSLink
            {...link}
            appearance="inline"
            className="mt-6 inline-flex font-semibold text-sun underline decoration-sun/40 underline-offset-4 hover:decoration-sun"
          />
        )}
      </div>
      <KeplerOrbit epoch={renderEpoch()} className="mx-auto w-full max-w-[720px]" />
    </div>
  </section>
)
