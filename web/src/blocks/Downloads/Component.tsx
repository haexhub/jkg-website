import React from 'react'
import { FileDownIcon } from 'lucide-react'

import type { DownloadsBlock as DownloadsBlockProps } from '@/payload-types'

import { getMediaUrl } from '@/utilities/getMediaUrl'
import { cn } from '@/utilities/ui'

const formatSize = (bytes?: number | null) => {
  if (!bytes) return ''
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`
}

export const DownloadsBlock: React.FC<DownloadsBlockProps & { className?: string }> = ({
  heading,
  files,
  className,
}) => {
  if (!files?.length) return null
  return (
    <div className={cn('not-prose my-8 rounded-sm border border-line bg-white p-5', className)}>
      {heading && <h3 className="mb-2 text-lg font-semibold text-ink">{heading}</h3>}
      <ul className="divide-y divide-line">
        {files.map(({ file, label, id }) => {
          if (!file || typeof file !== 'object') return null
          const ext = file.filename?.split('.').pop()?.toUpperCase()
          return (
            <li key={id}>
              <a
                href={getMediaUrl(file.url, file.updatedAt)}
                className="flex items-center gap-3 py-3 text-ink hover:text-brand-700"
                download
              >
                <FileDownIcon className="size-5 flex-none text-brand" />
                <span className="flex-1 font-medium">{label || file.filename}</span>
                <span className="text-xs text-muted-foreground">
                  {[ext, formatSize(file.filesize)].filter(Boolean).join(' · ')}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
