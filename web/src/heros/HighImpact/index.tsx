import React from 'react'

import type { Page } from '@/payload-types'

import { Media } from '@/components/Media'
import RichText from '@/components/RichText'
import { HeroLinks } from '../HeroLinks'

export const HighImpactHero: React.FC<Page['hero']> = ({ links, media, richText }) => {
  return (
    <section className="relative flex min-h-[70vh] items-end overflow-hidden text-white">
      {media && typeof media === 'object' && (
        <Media fill imgClassName="object-cover" priority resource={media} />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
      <div className="container relative z-10 pb-14">
        <div className="max-w-[40rem]">
          {richText && (
            <RichText
              data={richText}
              enableGutter={false}
              enableProse={false}
              className="[&_h1]:text-[clamp(36px,5vw,64px)] [&_h1]:leading-[1.05] [&_h1]:font-serif [&_h1]:font-semibold [&_h1]:tracking-[-0.02em] [&_h1_strong]:text-brand-100 [&_p]:mt-4 [&_p]:text-lg [&_p]:text-white/90"
            />
          )}
          <HeroLinks links={links} className="mt-6" />
        </div>
      </div>
    </section>
  )
}
