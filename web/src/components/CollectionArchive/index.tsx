import { cn } from '@/utilities/ui'
import React from 'react'

import { Card, CardPostData } from '@/components/Card'

export type Props = {
  posts: CardPostData[]
  className?: string
}

export const CollectionArchive: React.FC<Props> = ({ posts, className }) => {
  return (
    <div className={cn('container', className)}>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts?.map((result, index) =>
          typeof result === 'object' && result !== null ? (
            <Card key={index} className="h-full" doc={result} />
          ) : null,
        )}
      </div>
    </div>
  )
}
