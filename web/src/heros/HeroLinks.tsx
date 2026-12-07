import React from 'react'

import type { Page } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { cn } from '@/utilities/ui'

export const HeroLinks: React.FC<{ links: Page['hero']['links']; className?: string }> = ({ links, className }) => {
  if (!Array.isArray(links) || links.length === 0) return null
  return (
    <ul className={cn('flex flex-wrap gap-3', className)}>
      {links.map(({ link }, i) => (
        <li key={i}>
          <CMSLink {...link} size="lg" />
        </li>
      ))}
    </ul>
  )
}
