import type { Metadata } from 'next/types'
import { notFound, redirect } from 'next/navigation'
import React from 'react'

import { NEWS_BASE } from '@/utilities/paths'
import { NewsList } from '../../NewsList'

type Args = { params: Promise<{ pageNumber: string }> }

export default async function Page({ params }: Args) {
  const { pageNumber } = await params
  const page = Number(pageNumber)
  if (!Number.isInteger(page) || page < 1) notFound()
  if (page === 1) redirect(NEWS_BASE)
  return <NewsList page={page} />
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { pageNumber } = await params
  return { title: `Kepler-News – Seite ${pageNumber} | Johannes-Kepler-Gymnasium Chemnitz` }
}
