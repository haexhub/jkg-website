import type { Metadata } from 'next/types'
import React from 'react'

import { NewsList } from './NewsList'

export default async function Page() {
  return <NewsList page={1} />
}

export function generateMetadata(): Metadata {
  return { title: 'Kepler-News | Johannes-Kepler-Gymnasium Chemnitz' }
}
