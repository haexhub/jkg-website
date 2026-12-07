import React from 'react'

import type { FeatureCardsBlock as Props } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { cn } from '@/utilities/ui'
import { SectionHead } from '../NewsEvents/Component'

export const FeatureCardsBlock: React.FC<Props> = ({ kicker, heading, dark, cards, badges }) => {
  return (
    <section className={cn('py-16 md:py-24', dark ? 'bg-night text-white' : 'border-t border-line')}>
      <div className="container">
        <SectionHead kicker={kicker} heading={heading} dark={Boolean(dark)} />
        <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {(cards || []).map(({ id, highlight, title, text, enableLink, link }) => {
            const inner = (
              <>
                {highlight && (
                  <div
                    className={cn(
                      'font-serif text-[40px] leading-none font-semibold tracking-[-0.02em]',
                      dark ? 'text-sun' : 'text-brand-700',
                    )}
                  >
                    {highlight}
                  </div>
                )}
                <h3
                  className={cn(
                    'mt-4 mb-2 font-sans text-[19px] font-semibold',
                    dark ? 'text-white' : 'text-ink',
                    enableLink && 'decoration-sun decoration-2 underline-offset-4 group-hover:underline',
                  )}
                >
                  {title}
                </h3>
                {text && <p className={cn('text-[16px] leading-relaxed', dark ? 'text-white/65' : 'text-ink-2')}>{text}</p>}
              </>
            )
            const cls = cn('group block border-t pt-6', dark ? 'border-white/20' : 'border-ink/15')
            return enableLink && link ? (
              <CMSLink key={id} {...link} label={null} className={cls}>
                {inner}
              </CMSLink>
            ) : (
              <div key={id} className={cls}>
                {inner}
              </div>
            )
          })}
        </div>
        {badges && badges.length > 0 && (
          <div className={cn('mt-14 border-t pt-6', dark ? 'border-white/15' : 'border-line')}>
            <h3 className={cn('font-sans text-[13px] font-semibold tracking-[0.14em] uppercase', dark ? 'text-white/55' : 'text-muted-foreground')}>
              Partner & Netzwerke
            </h3>
            <ul className={cn('mt-3 flex flex-wrap gap-x-7 gap-y-2 text-[16px]', dark ? 'text-white/85' : 'text-ink-2')}>
              {badges.map(({ id, label }) => (
                <li key={id}>{label}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
