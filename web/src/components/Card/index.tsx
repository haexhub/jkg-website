import { cn } from '@/utilities/ui'
import Link from 'next/link'
import React from 'react'

import type { Category, Post } from '@/payload-types'

import { Media } from '@/components/Media'
import { formatDateShort } from '@/utilities/formatDateTime'
import { postPath } from '@/utilities/paths'

export type CardPostData = Pick<Post, 'slug' | 'categories' | 'meta' | 'title'> &
  Partial<Pick<Post, 'excerpt' | 'heroImage' | 'publishedAt'>>

// Kategorie als Textmarke: kräftiger Punkt + gut lesbare (dunklere) Schriftfarbe
const categoryColors: Record<string, { dot: string; text: string }> = {
  orange: { dot: 'bg-planet', text: 'text-[#a84b0c]' },
  blue: { dot: 'bg-brand', text: 'text-brand-700' },
  green: { dot: 'bg-[#2f9e5b]', text: 'text-[#1d6b3f]' },
  violet: { dot: 'bg-[#7a5ad8]', text: 'text-[#5536a8]' },
  gray: { dot: 'bg-ink-2', text: 'text-ink-2' },
}

export const CategoryChip: React.FC<{ category: Category | number | null | undefined }> = ({
  category,
}) => {
  if (!category || typeof category !== 'object') return null
  const c = categoryColors[category.color || 'blue'] ?? categoryColors.blue!
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-[12.5px] font-semibold tracking-[0.06em] uppercase',
        c.text,
      )}
    >
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', c.dot)} />
      {category.title}
    </span>
  )
}

export const Card: React.FC<{
  className?: string
  doc?: CardPostData
  feature?: boolean
}> = ({ className, doc, feature }) => {
  if (!doc) return null
  const { slug, categories, meta, title, excerpt, heroImage, publishedAt } = doc
  const image = heroImage || meta?.image
  const hasImage = Boolean(image && typeof image === 'object')
  const description = (excerpt || meta?.description || '').replace(/\s/g, ' ')
  const firstCategory = categories?.[0]

  return (
    <article
      className={cn(
        // Eigener Kasten: weiße Fläche + feiner Rand hebt die Kachel vom Papier-Hintergrund ab
        'group relative flex h-full flex-col overflow-hidden rounded-md border border-line bg-white',
        'transition-[border-color,box-shadow] duration-200 hover:border-ink/20 hover:shadow-[0_14px_32px_-18px_rgba(14,31,51,0.35)]',
        feature && 'md:col-span-2',
        feature && 'md:grid md:grid-cols-[1.35fr_1fr]',
        className,
      )}
    >
      {hasImage ? (
        <div
          className={cn(
            'relative aspect-[3/2] overflow-hidden bg-line',
            feature && 'md:aspect-auto md:min-h-[320px]',
          )}
        >
          <Media
            resource={image!}
            fill
            imgClassName="object-cover transition duration-500 group-hover:scale-[1.02]"
            size={feature ? '(max-width: 768px) 100vw, 45vw' : '(max-width: 768px) 100vw, 30vw'}
          />
        </div>
      ) : (
        // Ohne Beitragsbild: ruhige Fläche mit dem Schullogo, damit alle Kacheln gleich aufgebaut sind
        <div
          aria-hidden="true"
          className={cn(
            'relative flex aspect-[3/2] items-center justify-center bg-brand-50',
            feature && 'md:aspect-auto md:min-h-[320px]',
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/jkg-logo.jpg"
            alt=""
            width={579}
            height={430}
            className="w-[38%] opacity-60 mix-blend-multiply grayscale-[35%] transition duration-500 group-hover:opacity-80"
          />
        </div>
      )}
      <div
        className={cn(
          'flex flex-1 flex-col gap-2.5 p-5 md:p-6',
          feature && 'md:justify-center md:p-8',
        )}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-muted-foreground">
          <CategoryChip category={firstCategory} />
          {publishedAt && <time dateTime={publishedAt}>{formatDateShort(publishedAt)}</time>}
        </div>
        <h3
          className={cn(
            'font-serif text-[22px] leading-[1.22] font-semibold tracking-[-0.01em] text-ink',
            feature && 'md:text-[32px] md:leading-[1.15]',
          )}
        >
          <Link
            href={postPath(slug)}
            className="decoration-sun decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0 focus-visible:outline-none"
          >
            {title}
          </Link>
        </h3>
        {description && (
          <p
            className={cn(
              'text-[16px] leading-relaxed text-ink-2',
              feature ? 'line-clamp-4 md:text-[17px]' : 'line-clamp-3',
            )}
          >
            {description}
          </p>
        )}
      </div>
    </article>
  )
}
