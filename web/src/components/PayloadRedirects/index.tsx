import type React from 'react'

import configPromise from '@payload-config'
import { notFound, redirect } from 'next/navigation'
import { getPayload } from 'payload'

import { getCachedRedirects } from '@/utilities/getRedirects'
import { referencePath } from '@/utilities/paths'

interface Props {
  disableNotFound?: boolean
  url: string
}

/** Weiterleitungen aus „Website → Weiterleitungen“ (z. B. alte WordPress-Adressen). */
export const PayloadRedirects: React.FC<Props> = async ({ disableNotFound, url }) => {
  const redirects = await getCachedRedirects()()
  const normalized = url.replace(/\/+$/, '') || '/'
  const redirectItem = redirects.find((r) => (r.from.replace(/\/+$/, '') || '/') === normalized)

  if (redirectItem) {
    if (redirectItem.to?.type === 'custom' && redirectItem.to.url) {
      redirect(redirectItem.to.url)
    }

    const ref = redirectItem.to?.reference
    if (ref) {
      let value: unknown = ref.value
      if (typeof value === 'number' || typeof value === 'string') {
        const payload = await getPayload({ config: configPromise })
        value = await payload.findByID({
          collection: ref.relationTo,
          id: value,
          depth: 0,
          disableErrors: true,
          overrideAccess: false,
        })
      }
      const target = referencePath({ relationTo: ref.relationTo, value })
      if (target && target !== normalized) redirect(target)
    }
  }

  if (disableNotFound) return null

  notFound()
}
