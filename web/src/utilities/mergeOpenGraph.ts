import type { Metadata } from 'next'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  locale: 'de_DE',
  description:
    'Johannes-Kepler-Gymnasium Chemnitz – MINT-EC-Schule und Kompetenzzentrum für Begabungs- und Begabtenförderung.',
  siteName: 'Johannes-Kepler-Gymnasium Chemnitz',
  title: 'Johannes-Kepler-Gymnasium Chemnitz',
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
  }
}
