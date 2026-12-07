import clsx from 'clsx'
import React from 'react'

import type { Post } from '@/payload-types'

import { Card } from '../../components/Card'

export type RelatedPostsProps = {
  className?: string
  docs?: Post[]
}

export const RelatedPosts: React.FC<RelatedPostsProps> = ({ className, docs }) => {
  if (!docs?.length) return null
  return (
    <section className={clsx(className)} aria-labelledby="related-heading">
      <h2 id="related-heading" className="mb-5 text-2xl font-bold tracking-tight text-ink">
        Das könnte dich auch interessieren
      </h2>
      <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
        {docs.map((doc) => (
          <Card key={doc.id} doc={doc} />
        ))}
      </div>
    </section>
  )
}
