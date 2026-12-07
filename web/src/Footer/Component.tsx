import { getCachedGlobal } from '@/utilities/getGlobals'
import Link from 'next/link'
import React from 'react'

import { CMSLink } from '@/components/Link'
import { Logo } from '@/components/Logo/Logo'

export async function Footer() {
  const footer = await getCachedGlobal('footer', 1)()

  const columns = footer?.columns || []
  const legal = footer?.navItems || []
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto bg-night pt-16 pb-8 text-[15px] text-white/65">
      <div className="container">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" aria-label="Zur Startseite">
              <Logo inverted />
            </Link>
            <address className="mt-5 not-italic leading-relaxed">
              {footer?.address?.split('\n').map((line, i) => (
                <React.Fragment key={i}>
                  {line}
                  <br />
                </React.Fragment>
              ))}
              {footer?.phone && (
                <>
                  <br />
                  Telefon:{' '}
                  <a className="hover:text-white" href={`tel:${footer.phone.replace(/[^\d+]/g, '')}`}>
                    {footer.phone}
                  </a>
                  <br />
                </>
              )}
              {footer?.email && (
                <a className="hover:text-white" href={`mailto:${footer.email}`}>
                  {footer.email}
                </a>
              )}
            </address>
          </div>

          {columns.map((col) => (
            <div key={col.id}>
              <h2 className="mb-4 font-sans text-[13px] font-semibold tracking-[0.14em] text-sun uppercase">{col.title}</h2>
              <ul className="grid gap-2">
                {(col.links || []).map(({ link, id }) => (
                  <li key={id}>
                    <CMSLink {...link} className="hover:text-white" />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap justify-between gap-4 border-t border-white/15 pt-6 text-[14px]">
          <span>© {year} Johannes-Kepler-Gymnasium Chemnitz</span>
          <nav aria-label="Rechtliches" className="flex flex-wrap gap-x-4 gap-y-1">
            {legal.map(({ link, id }) => (
              <CMSLink key={id} {...link} className="hover:text-white" />
            ))}
            <Link href="/admin" className="hover:text-white">
              Redaktions-Login
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
