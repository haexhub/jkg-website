import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

import type { Post } from '../../../payload-types'
import { NEWS_BASE, postPath } from '@/utilities/paths'

const revalidateLists = () => {
  revalidatePath('/')
  revalidatePath(NEWS_BASE)
  revalidateTag('posts-sitemap', 'max')
}

export const revalidatePost: CollectionAfterChangeHook<Post> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    if (doc._status === 'published') {
      const path = postPath(doc.slug)
      payload.logger.info(`Revalidating post at path: ${path}`)
      revalidatePath(path)
      revalidateLists()
    }

    // War vorher veröffentlicht und ist es jetzt nicht mehr → alten Pfad neu laden
    if (previousDoc?._status === 'published' && doc._status !== 'published') {
      revalidatePath(postPath(previousDoc.slug))
      revalidateLists()
    }
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Post> = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) {
    revalidatePath(postPath(doc?.slug))
    revalidateLists()
  }
  return doc
}
