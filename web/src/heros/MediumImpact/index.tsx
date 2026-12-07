import React from 'react'

import type { Page } from '@/payload-types'

import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { HeroLinks } from '../HeroLinks'

export const MediumImpactHero: React.FC<Page['hero']> = ({ links, media, richText }) => {
  return (
    <section className="pt-12 md:pt-16">
      <div className="container mb-8 max-w-[56rem]!">
        {richText && (
          <RichText
            data={richText}
            enableGutter={false}
            enableProse={false}
            className="[&_h1]:text-[clamp(32px,4.4vw,52px)] [&_h1]:leading-[1.08] [&_h1]:font-serif [&_h1]:font-semibold [&_h1]:tracking-[-0.02em] [&_h1_strong]:text-brand-700 [&_h1_strong]:italic [&_p]:mt-4 [&_p]:text-lg [&_p]:text-ink-2"
          />
        )}
        <HeroLinks links={links} className="mt-6" />
      </div>
      {media && typeof media === 'object' && (
        <div className="container">
          <div className="relative aspect-[21/9] overflow-hidden rounded-sm">
            <Media fill imgClassName="object-cover" priority resource={media} />
          </div>
          {media?.caption && (
            <div className="mt-3 text-sm text-muted-foreground">
              <RichText data={media.caption} enableGutter={false} enableProse={false} />
            </div>
          )}
        </div>
      )}
    </section>
  )
}
