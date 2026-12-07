'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useState } from 'react'
import { MenuIcon, SearchIcon, XIcon } from 'lucide-react'

import type { Header } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Logo } from '@/components/Logo/Logo'
import { HeaderNav } from './Nav'

interface HeaderClientProps {
  data: Header
}

export const HeaderClient: React.FC<HeaderClientProps> = ({ data }) => {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  // Menü bei Seitenwechsel schließen (State-Anpassung während des Renderns, ohne Effect)
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
  }

  const topLinks = data?.topLinks || []
  const cta = data?.cta

  return (
    <>
      {topLinks.length > 0 && (
        <div className="hidden bg-night text-[13px] text-white/75 md:block">
          <div className="container flex h-[38px] items-center justify-between">
            <span>Humboldtplatz 1 · 09130 Chemnitz</span>
            <div className="flex gap-5">
              {topLinks.map(({ link, id }) => (
                <CMSLink key={id} {...link} className="hover:text-white" />
              ))}
            </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md backdrop-saturate-150">
        <div className="container flex h-[80px] items-center gap-6">
          <Link href="/" aria-label="Zur Startseite" className="flex-none">
            <Logo logo={data?.logo} />
          </Link>

          <HeaderNav data={data} className="ml-auto hidden lg:flex" />

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <Link
              href="/search"
              className="grid size-10 place-items-center rounded-full text-ink-2 hover:bg-black/5"
              aria-label="Suche"
            >
              <SearchIcon className="size-5" />
            </Link>
            {cta?.enabled && cta.link && (
              <CMSLink
                {...cta.link}
                className="hidden rounded bg-brand px-4 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-700 sm:inline-flex"
              />
            )}
            <button
              type="button"
              className="grid size-10 place-items-center rounded border border-line bg-white lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Menü schließen' : 'Menü öffnen'}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div id="mobile-nav" className="max-h-[calc(100vh-80px)] overflow-y-auto border-t border-line bg-paper lg:hidden">
            <HeaderNav data={data} mobile className="container py-4" />
            {cta?.enabled && cta.link && (
              <div className="container pb-4">
                <CMSLink
                  {...cta.link}
                  className="flex justify-center rounded bg-brand px-5 py-3 font-semibold text-white"
                />
              </div>
            )}
            {topLinks.length > 0 && (
              <div className="container flex flex-wrap gap-x-5 gap-y-2 border-t border-line py-4 text-sm text-muted-foreground">
                {topLinks.map(({ link, id }) => (
                  <CMSLink key={id} {...link} />
                ))}
              </div>
            )}
          </div>
        )}
      </header>
    </>
  )
}
