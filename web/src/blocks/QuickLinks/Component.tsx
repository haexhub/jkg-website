import React from 'react'
import {
  BookOpenIcon,
  CalendarDaysIcon,
  ClockIcon,
  DownloadIcon,
  InfoIcon,
  MailIcon,
  MapPinIcon,
  SmartphoneIcon,
  UsersIcon,
  UtensilsIcon,
  type LucideIcon,
} from 'lucide-react'

import type { QuickLinksBlock as Props } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { cn } from '@/utilities/ui'

const icons: Record<string, LucideIcon> = {
  calendar: CalendarDaysIcon,
  utensils: UtensilsIcon,
  clock: ClockIcon,
  mail: MailIcon,
  users: UsersIcon,
  book: BookOpenIcon,
  download: DownloadIcon,
  smartphone: SmartphoneIcon,
  info: InfoIcon,
  map: MapPinIcon,
}

export const QuickLinksBlock: React.FC<Props> = ({ items, overlapHero }) => {
  if (!items?.length) return null
  return (
    // „Direkt unter dem Kopfbereich“: als Leiste über die volle Breite, sonst als Abschnitt im Fluss
    <div className={cn(overlapHero ? 'border-b border-line bg-white' : 'container my-12')}>
      <ul
        className={cn(
          'grid sm:grid-cols-2 lg:grid-cols-4',
          overlapHero ? 'container' : 'border-y border-line',
        )}
      >
        {items.map(({ id, title, text, icon, link }) => {
          const Icon = icons[icon || 'info'] ?? InfoIcon
          return (
            <li key={id} className="border-line lg:px-6 lg:first:pl-0 not-first:border-t sm:not-first:border-t-0 lg:not-first:border-l sm:[&:nth-child(n+3)]:border-t lg:[&:nth-child(n+3)]:border-t-0">
              <CMSLink
                {...link}
                label={null}
                className="group flex items-center gap-4 py-5"
              >
                <Icon aria-hidden="true" className="size-6 flex-none text-brand" strokeWidth={1.6} />
                <span className="min-w-0 flex-1">
                  <b className="block text-[16px] font-semibold text-ink">{title}</b>
                  {text && <span className="text-[14px] text-muted-foreground">{text}</span>}
                </span>
                <span aria-hidden="true" className="text-ink/30 transition group-hover:translate-x-0.5 group-hover:text-brand">
                  →
                </span>
              </CMSLink>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
