import type { Metadata } from 'next'

import type { Media, Page, Post, Config } from '../payload-types'

import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

const SITE_NAME = 'Johannes-Kepler-Gymnasium Chemnitz'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  if (image && typeof image === 'object' && 'url' in image) {
    const serverUrl = getServerSideURL()
    const ogUrl = image.sizes?.og?.url
    return ogUrl ? serverUrl + ogUrl : serverUrl + image.url
  }
  return undefined
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | null
}): Promise<Metadata> => {
  const { doc } = args

  const heroImage = doc && 'heroImage' in doc ? doc.heroImage : undefined
  const ogImage = getImageURL(doc?.meta?.image || heroImage)
  const baseTitle = doc?.meta?.title || doc?.title
  const title = baseTitle && doc?.slug !== 'home' ? `${baseTitle} | ${SITE_NAME}` : SITE_NAME
  const description =
    doc?.meta?.description || (doc && 'excerpt' in doc ? doc.excerpt : undefined) || undefined

  return {
    description,
    openGraph: mergeOpenGraph({
      description: description || '',
      images: ogImage ? [{ url: ogImage }] : undefined,
      title,
    }),
    title,
  }
}
