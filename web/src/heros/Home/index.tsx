import React from 'react'

import type { Page } from '@/payload-types'

import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { cn } from '@/utilities/ui'
import { HeroLinks } from '../HeroLinks'

export const HomeHero: React.FC<Page['hero']> = ({ eyebrow, richText, links, media }) => {
  const image = media && typeof media === 'object' ? media : null

  return (
    <section className="relative border-b border-line">
      {/* Foto: mobil oben, ab lg rechts bis an den Bildschirmrand */}
      {image && (
        <div className="relative h-[260px] sm:h-[360px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[52vw]">
          <Media
            resource={image}
            fill
            priority
            imgClassName="object-cover"
            size="(max-width: 1024px) 100vw, 52vw"
          />
          {image.credit && (
            <span className="absolute right-3 bottom-2 text-[11px] text-white/85 [text-shadow:0_1px_2px_rgba(0,0,0,0.6)]">
              Foto: {image.credit}
            </span>
          )}
        </div>
      )}

      <div className="container relative">
        <div className={cn('py-12 md:py-16 lg:py-28', image ? 'lg:max-w-[44%]' : 'max-w-[44rem]')}>
          {eyebrow && (
            <p className="flex items-center gap-3 text-[13px] font-semibold tracking-[0.14em] text-brand-700 uppercase">
              <span aria-hidden="true" className="h-px w-8 bg-sun-600" />
              {eyebrow}
            </p>
          )}
          {richText && (
            <RichText
              data={richText}
              enableGutter={false}
              enableProse={false}
              className="mt-6 [&_h1]:mb-6 [&_h1]:font-serif [&_h1]:text-[clamp(42px,5vw,70px)] [&_h1]:leading-[1.02] [&_h1]:font-semibold [&_h1]:tracking-[-0.025em] [&_h1]:text-ink [&_h1_strong]:font-semibold [&_h1_strong]:text-brand-700 [&_h1_strong]:italic [&_p]:max-w-[32em] [&_p]:text-[19px] [&_p]:leading-relaxed [&_p]:text-ink-2"
            />
          )}
          <HeroLinks links={links} className="mt-8" />
        </div>
      </div>
    </section>
  )
}
