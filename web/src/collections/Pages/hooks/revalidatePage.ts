import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

import type { Page } from '../../../payload-types'
import { pagePath } from '@/utilities/paths'

export const revalidatePage: CollectionAfterChangeHook<Page> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    if (doc._status === 'published') {
      const path = pagePath(doc)
      payload.logger.info(`Revalidating page at path: ${path}`)
      revalidatePath(path)
      revalidateTag('pages-sitemap', 'max')
    }

    if (previousDoc?._status === 'published') {
      const oldPath = pagePath(previousDoc)
      if (doc._status !== 'published' || oldPath !== pagePath(doc)) {
        revalidatePath(oldPath)
        revalidateTag('pages-sitemap', 'max')
      }
    }
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Page> = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) {
    revalidatePath(pagePath(doc))
    revalidateTag('pages-sitemap', 'max')
  }
  return doc
}
