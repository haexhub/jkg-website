import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import React from 'react'

// Schriften als npm-Pakete → werden von der eigenen Domain ausgeliefert (kein Google-Abruf, DSGVO)
import '@fontsource-variable/source-sans-3/wght.css'
import '@fontsource-variable/source-sans-3/wght-italic.css'
import '@fontsource-variable/source-serif-4/opsz.css'
import '@fontsource-variable/source-serif-4/opsz-italic.css'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { Providers } from '@/providers'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { draftMode } from 'next/headers'

import './globals.css'

import { getServerSideURL } from '@/utilities/getURL'

// Seiten werden pro Aufruf aus der Datenbank erzeugt (Menü/Fußzeile/Weiterleitungen sind gecacht).
// So braucht der Docker-Build keine Datenbank und Änderungen sind sofort sichtbar.
export const dynamic = 'force-dynamic'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()

  return (
    // Schriften werden lokal ausgeliefert (kein Google-Fonts-Abruf → DSGVO-freundlich)
    <html className={cn(GeistMono.variable)} lang="de" data-theme="light">
      <head>
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.png" rel="icon" type="image/png" sizes="32x32" />
      </head>
      <body>
        <a
          href="#inhalt"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-white focus:px-4 focus:py-2 focus:shadow"
        >
          Zum Inhalt springen
        </a>
        <Providers>
          <AdminBar
            adminBarProps={{
              preview: isEnabled,
            }}
          />

          <Header />
          <main id="inhalt" className="flex-1">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  title: {
    default: 'Johannes-Kepler-Gymnasium Chemnitz',
    template: '%s',
  },
  description:
    'Johannes-Kepler-Gymnasium Chemnitz – MINT-EC-Schule und Kompetenzzentrum für Begabungs- und Begabtenförderung.',
  openGraph: mergeOpenGraph(),
}
