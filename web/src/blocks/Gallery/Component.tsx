import React from 'react'

import type { GalleryBlock as GalleryBlockProps } from '@/payload-types'

import { Media } from '@/components/Media'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { cn } from '@/utilities/ui'

const cols: Record<string, string> = {
  '2': 'sm:grid-cols-2',
  '3': 'sm:grid-cols-2 lg:grid-cols-3',
  '4': 'grid-cols-2 lg:grid-cols-4',
}

export const GalleryBlock: React.FC<GalleryBlockProps & { className?: string }> = ({
  images,
  columns,
  className,
}) => {
  const list = (images || []).filter((img) => typeof img === 'object' && img !== null)
  if (!list.length) return null

  return (
    <div className={cn('not-prose my-8 grid gap-3', cols[columns || '3'], className)}>
      {list.map((img) =>
        typeof img === 'object' ? (
          <a
            key={img.id}
            href={getMediaUrl(img.url, img.updatedAt)}
            target="_blank"
            rel="noreferrer"
            className="group relative block aspect-[4/3] overflow-hidden rounded-sm bg-line"
            aria-label={img.alt ? `Bild vergrößern: ${img.alt}` : 'Bild vergrößern'}
          >
            <Media
              resource={img}
              fill
              imgClassName="object-cover transition duration-500 group-hover:scale-105"
              size="(max-width: 640px) 100vw, 33vw"
            />
          </a>
        ) : null,
      )}
    </div>
  )
}
