import React from 'react'

import type { CallToActionBlock as CTABlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { CMSLink } from '@/components/Link'
import { cn } from '@/utilities/ui'

export const CallToActionBlock: React.FC<CTABlockProps> = ({ links, richText }) => {
  return (
    <div className="container my-16 md:my-24">
      <div className="grid items-center gap-8 rounded-sm bg-sun px-7 py-10 text-ink md:px-14 md:py-14 lg:grid-cols-[1.4fr_1fr]">
        <div>
          {richText && (
            <RichText
              data={richText}
              enableGutter={false}
              enableProse={false}
              className="[&_h2]:mb-3 [&_h2]:font-serif [&_h2]:text-[clamp(30px,3.6vw,46px)] [&_h2]:leading-[1.05] [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_h3]:mb-3 [&_h3]:font-serif [&_h3]:text-[28px] [&_h3]:font-semibold [&_p]:max-w-[36em] [&_p]:text-[18px] [&_p]:leading-relaxed [&_p]:text-ink/80"
            />
          )}
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          {(links || []).map(({ link }, i) => (
            <CMSLink
              key={i}
              {...link}
              appearance="inline"
              className={cn(
                'inline-flex h-12 items-center rounded px-6 text-[16px] font-semibold transition-colors',
                link.appearance === 'outline'
                  ? 'border border-ink/40 text-ink hover:border-ink hover:bg-white/30'
                  : 'bg-ink text-white hover:bg-night',
              )}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
