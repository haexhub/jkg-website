import type { Metadata } from 'next'

import React from 'react'

import { PageView, queryPageByPath } from '@/components/PageView'
import { generateMeta } from '@/utilities/generateMeta'

type Args = {
  params: Promise<{ slug?: string[] }>
}

const toPath = (slug: string[] = []) => '/' + slug.map((s) => decodeURIComponent(s)).join('/')

export default async function Page({ params }: Args) {
  const { slug } = await params
  return <PageView path={toPath(slug)} />
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const page = await queryPageByPath(toPath(slug))
  return generateMeta({ doc: page })
}
