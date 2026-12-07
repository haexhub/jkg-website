import { PreviewSearchParams } from '@/app/(frontend)/next/preview/route'
import { PayloadRequest, CollectionSlug } from 'payload'

import { NEWS_BASE } from './paths'

const collectionPrefixMap: Partial<Record<CollectionSlug, string>> = {
  posts: NEWS_BASE,
  pages: '',
}

type Props = {
  collection: keyof typeof collectionPrefixMap
  slug: string
  req: PayloadRequest
  /** Vollständiger Pfad (für verschachtelte Seiten); hat Vorrang vor `slug`. */
  path?: string
}

export const generatePreviewPath = ({ collection, slug, path }: Props) => {
  if (!path && (slug === undefined || slug === null)) {
    return null
  }

  const encodedParams = new URLSearchParams({
    path: path ?? `${collectionPrefixMap[collection]}/${encodeURIComponent(slug)}`,
    previewSecret: process.env.PREVIEW_SECRET || '',
  } satisfies PreviewSearchParams)

  const url = `/next/preview?${encodedParams.toString()}`

  return url
}
