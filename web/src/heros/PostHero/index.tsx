import React from 'react'
import Link from 'next/link'
import { ArrowLeftIcon } from 'lucide-react'

import type { Post } from '@/payload-types'

import { CategoryChip } from '@/components/Card'
import { Media } from '@/components/Media'
import { formatDateTime } from '@/utilities/formatDateTime'
import { NEWS_BASE } from '@/utilities/paths'

export const PostHero: React.FC<{
  post: Post
}> = ({ post }) => {
  const { categories, heroImage, byline, publishedAt, title } = post

  return (
    <header className="pt-10 md:pt-14">
      <div className="container max-w-[52rem]!">
        <Link
          href={NEWS_BASE}
          className="mb-8 inline-flex items-center gap-1.5 text-[15px] font-semibold text-ink-2 hover:text-brand-700"
        >
          <ArrowLeftIcon className="size-4" /> Alle Kepler-News
        </Link>
        <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-muted-foreground">
          {categories?.map((c, i) => <CategoryChip key={i} category={c} />)}
          {publishedAt && <time dateTime={publishedAt}>{formatDateTime(publishedAt)}</time>}
          {byline && <span>· {byline}</span>}
        </div>
        <h1 className="font-serif text-[clamp(34px,4.6vw,54px)] leading-[1.08] font-semibold tracking-[-0.02em] text-ink">
          {title}
        </h1>
      </div>
      {heroImage && typeof heroImage === 'object' && (
        <div className="container mt-10 max-w-[64rem]!">
          <div className="relative aspect-[16/9] overflow-hidden rounded-sm bg-line">
            <Media fill priority imgClassName="object-cover" resource={heroImage} size="(max-width: 1024px) 100vw, 1024px" />
          </div>
        </div>
      )}
    </header>
  )
}
