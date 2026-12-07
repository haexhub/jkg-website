import React from 'react'

import type { Page } from '@/payload-types'

import RichText from '@/components/RichText'
import { HeroLinks } from '../HeroLinks'

type LowImpactHeroType =
  | {
      children?: React.ReactNode
      richText?: never
      eyebrow?: string | null
      links?: never
    }
  | (Omit<Page['hero'], 'richText'> & {
      children?: never
      richText?: Page['hero']['richText']
    })

export const LowImpactHero: React.FC<LowImpactHeroType> = ({ children, richText, eyebrow, links }) => {
  return (
    <section className="border-b border-line">
      <div className="container py-12 md:py-20">
        <div className="max-w-[48rem]">
          {eyebrow && (
            <p className="flex items-center gap-3 text-[13px] font-semibold tracking-[0.14em] text-brand-700 uppercase">
              <span aria-hidden="true" className="h-px w-8 bg-sun-600" />
              {eyebrow}
            </p>
          )}
          {children ||
            (richText && (
              <RichText
                data={richText}
                enableGutter={false}
                enableProse={false}
                className="mt-3 [&_h1]:font-serif [&_h1]:text-[clamp(36px,4.6vw,58px)] [&_h1]:leading-[1.05] [&_h1]:font-semibold [&_h1]:tracking-[-0.02em] [&_h1]:text-ink [&_h1_strong]:text-brand-700 [&_h1_strong]:italic [&_p]:mt-5 [&_p]:max-w-[36em] [&_p]:text-[19px] [&_p]:text-ink-2"
              />
            ))}
          <HeroLinks links={links} className="mt-6" />
        </div>
      </div>
    </section>
  )
}
