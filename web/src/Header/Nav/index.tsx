'use client'

import React, { useState } from 'react'
import { ChevronDownIcon } from 'lucide-react'

import type { Header as HeaderType } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { cn } from '@/utilities/ui'

type Props = {
  data: HeaderType
  className?: string
  mobile?: boolean
}

export const HeaderNav: React.FC<Props> = ({ data, className, mobile }) => {
  const navItems = data?.navItems || []

  if (mobile) {
    return (
      <nav aria-label="Hauptnavigation" className={cn('flex flex-col', className)}>
        {navItems.map((item) => (
          <MobileItem key={item.id} item={item} />
        ))}
      </nav>
    )
  }

  return (
    <nav aria-label="Hauptnavigation" className={cn('items-center gap-1', className)}>
      {navItems.map(({ link, children, id }) => {
        const hasChildren = Boolean(children && children.length > 0)
        return (
          <div key={id} className="group relative">
            <CMSLink
              {...link}
              className="flex items-center gap-1 rounded px-3 py-2.5 text-[15px] font-medium text-ink-2 hover:bg-black/5 hover:text-ink"
            >
              {hasChildren && (
                <ChevronDownIcon className="size-4 opacity-50 transition group-hover:rotate-180" />
              )}
            </CMSLink>
            {hasChildren && (
              <div className="invisible absolute left-0 top-full z-50 pt-2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                <ul className="min-w-64 rounded-md border border-line bg-white p-1.5 shadow-[0_18px_40px_-24px_rgba(14,31,51,0.35)]">
                  {children!.map(({ link: child, id: childId }) => (
                    <li key={childId}>
                      <CMSLink
                        {...child}
                        className="block rounded px-3 py-2 text-[14.5px] text-ink-2 hover:bg-brand-50 hover:text-brand-700"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )
      })}
    </nav>
  )
}

const MobileItem: React.FC<{ item: NonNullable<HeaderType['navItems']>[number] }> = ({ item }) => {
  const [open, setOpen] = useState(false)
  const hasChildren = Boolean(item.children && item.children.length > 0)

  return (
    <div className="border-b border-line last:border-0">
      <div className="flex items-center">
        <CMSLink {...item.link} className="flex-1 py-3 text-[17px] font-semibold text-ink" />
        {hasChildren && (
          <button
            type="button"
            className="grid size-10 place-items-center"
            aria-expanded={open}
            aria-label={`Untermenü ${item.link.label} ${open ? 'schließen' : 'öffnen'}`}
            onClick={() => setOpen((o) => !o)}
          >
            <ChevronDownIcon className={cn('size-5 transition', open && 'rotate-180')} />
          </button>
        )}
      </div>
      {hasChildren && open && (
        <ul className="pb-3 pl-3">
          {item.children!.map(({ link, id }) => (
            <li key={id}>
              <CMSLink {...link} className="block py-2 text-ink-2" />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
