import type { Metadata } from 'next'
import React from 'react'

import { PageView, queryPageByPath } from '@/components/PageView'
import { generateMeta } from '@/utilities/generateMeta'

export default async function HomePage() {
  return <PageView path="/" />
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await queryPageByPath('/')
  return generateMeta({ doc: page })
}
