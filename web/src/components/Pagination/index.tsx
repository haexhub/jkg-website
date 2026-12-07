import Link from 'next/link'
import React from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'

import { cn } from '@/utilities/ui'

/** Seitennavigation mit echten Links. `basePath` z. B. '/news' → /news/page/2 */
export const Pagination: React.FC<{
  className?: string
  page: number
  totalPages: number
  basePath: string
}> = ({ className, page, totalPages, basePath }) => {
  if (totalPages <= 1) return null
  const href = (p: number) => (p <= 1 ? basePath : `${basePath}/page/${p}`)

  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1])
  const list = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b)

  const item = 'grid h-10 min-w-10 place-items-center rounded px-3 text-[15px] font-semibold'

  return (
    <nav aria-label="Seitennavigation" className={cn('my-12 flex items-center justify-center gap-1.5', className)}>
      {page > 1 ? (
        <Link href={href(page - 1)} className={cn(item, 'hover:bg-black/5')} aria-label="Vorherige Seite">
          <ChevronLeftIcon className="size-4" />
        </Link>
      ) : null}
      {list.map((p, i) => (
        <React.Fragment key={p}>
          {i > 0 && p - list[i - 1]! > 1 && <span className="px-1 text-muted-foreground">…</span>}
          <Link
            href={href(p)}
            aria-current={p === page ? 'page' : undefined}
            className={cn(item, p === page ? 'bg-ink text-white' : 'hover:bg-black/5')}
          >
            {p}
          </Link>
        </React.Fragment>
      ))}
      {page < totalPages ? (
        <Link href={href(page + 1)} className={cn(item, 'hover:bg-black/5')} aria-label="Nächste Seite">
          <ChevronRightIcon className="size-4" />
        </Link>
      ) : null}
    </nav>
  )
}
