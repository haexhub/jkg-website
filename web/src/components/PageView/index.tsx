import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { getPayload } from 'payload'
import React, { cache } from 'react'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { RenderHero } from '@/heros/RenderHero'
import { pagePath } from '@/utilities/paths'

/**
 * Sucht eine Seite anhand ihres vollständigen Pfads, z. B. „/die-schule/hausordnung“.
 * Startseite = Seite mit dem Slug „home“.
 */
export const queryPageByPath = cache(async (path: string) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })

  const segments = path.split('/').filter(Boolean)
  const slug = segments.length === 0 ? 'home' : segments[segments.length - 1]!

  const result = await payload.find({
    collection: 'pages',
    draft,
    limit: 20,
    pagination: false,
    overrideAccess: draft,
    depth: 2,
    where: { slug: { equals: slug } },
  })

  const target = segments.length === 0 ? '/' : `/${segments.join('/')}`
  return result.docs.find((doc) => pagePath(doc) === target) ?? null
})

export const PageView: React.FC<{ path: string }> = async ({ path }) => {
  const { isEnabled: draft } = await draftMode()
  const page = await queryPageByPath(path)

  if (!page && path === '/') {
    // Frische Installation ohne Startseite
    return (
      <div className="container py-24 text-center">
        <h1 className="font-serif text-4xl font-semibold text-ink">Willkommen!</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-ink-2">
          Die Website wird gerade eingerichtet. Lege im Redaktionsbereich eine Seite mit dem Slug „home“ an
          – oder führe <code>pnpm seed</code> aus.
        </p>
        <Link
          href="/admin"
          className="mt-8 inline-flex h-12 items-center rounded bg-brand px-6 font-semibold text-white"
        >
          Zum Redaktionsbereich
        </Link>
      </div>
    )
  }

  if (!page) {
    return <PayloadRedirects url={path} />
  }

  return (
    <article className="pb-16">
      {/* Weiterleitungen gelten auch für existierende Seiten */}
      <PayloadRedirects disableNotFound url={path} />
      {draft && <LivePreviewListener />}
      <RenderHero {...page.hero} />
      <RenderBlocks blocks={page.layout} />
    </article>
  )
}
