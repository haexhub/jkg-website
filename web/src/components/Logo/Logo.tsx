/* eslint-disable @next/next/no-img-element */
import clsx from 'clsx'
import React from 'react'

import type { Media } from '@/payload-types'
import { getMediaUrl } from '@/utilities/getMediaUrl'

interface Props {
  className?: string
  /** Optional anderes Logo aus „Kopfzeile & Menü“ – sonst das Schullogo aus public/jkg-logo.jpg */
  logo?: Media | number | null
  /** Für dunkle Hintergründe: Logo auf weißer Fläche, heller Text */
  inverted?: boolean
}

export const Logo = ({ className, logo, inverted }: Props) => {
  const uploaded = logo && typeof logo === 'object' && logo.url ? logo : null
  const src = uploaded ? getMediaUrl(uploaded.url!, uploaded.updatedAt) : '/jkg-logo.jpg'

  return (
    <span className={clsx('flex items-center gap-3', className)}>
      <img
        src={src}
        alt=""
        width={uploaded?.width ?? 579}
        height={uploaded?.height ?? 430}
        className={clsx(
          'w-auto',
          // Das Logo hat weißen Grund: hell → per „multiply“ ausblenden, dunkel → auf weißer Fläche zeigen
          inverted ? 'h-[60px] rounded-sm bg-white p-1.5' : 'h-[54px] mix-blend-multiply',
        )}
      />
      <span className={clsx('leading-[1.1]', !inverted && 'hidden sm:block')}>
        <b
          className={clsx(
            'block font-serif text-[17px] font-semibold tracking-[-0.01em]',
            inverted ? 'text-white' : 'text-ink',
          )}
        >
          Johannes-Kepler-Gymnasium
        </b>
        <span className={clsx('text-[13px] tracking-[0.04em]', inverted ? 'text-white/60' : 'text-muted-foreground')}>
          Chemnitz
        </span>
      </span>
    </span>
  )
}
