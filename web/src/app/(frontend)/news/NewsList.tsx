import React from 'react'

import { CollectionArchive } from '@/components/CollectionArchive'
import { Pagination } from '@/components/Pagination'
import { LowImpactHero } from '@/heros/LowImpact'
import { NEWS_BASE } from '@/utilities/paths'
import { getLatestPosts } from '@/utilities/queries'

export const NEWS_PER_PAGE = 12

export const NewsList = async ({ page }: { page: number }) => {
  const posts = await getLatestPosts({ limit: NEWS_PER_PAGE, page })

  return (
    <div className="pb-16">
      <LowImpactHero eyebrow="Aktuelles">
        <h1 className="mt-2 text-[clamp(32px,4.4vw,52px)] leading-[1.08] font-serif font-semibold tracking-[-0.02em] text-ink">
          Kepler-News
        </h1>
        <p className="mt-4 text-lg text-ink-2">
          Was am JKG los ist – von Schülerinnen, Schülern, Lehrkräften und AGs.
          {posts.totalDocs > 0 && <span className="text-muted-foreground"> · {posts.totalDocs} Beiträge</span>}
        </p>
      </LowImpactHero>

      <CollectionArchive posts={posts.docs} className="mt-10" />
      {posts.docs.length === 0 && <p className="container mt-10 text-muted-foreground">Keine Beiträge gefunden.</p>}

      <div className="container">
        <Pagination basePath={NEWS_BASE} page={posts.page ?? page} totalPages={posts.totalPages} />
      </div>
    </div>
  )
}
