import type { slugField } from 'payload'

type Slugify = NonNullable<NonNullable<Parameters<typeof slugField>[0]>['slugify']>

/** URL-freundlicher Slug mit deutscher Umlaut-Behandlung: „Schüler-Café“ → „schueler-cafe“ */
export const toSlug = (value: string): string =>
  value
    .normalize('NFC') // „u“ + Trema (z. B. aus macOS) zu „ü“ zusammenfassen
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120)

export const germanSlugify: Slugify = ({ valueToSlugify }) =>
  typeof valueToSlugify === 'string' ? toSlug(valueToSlugify) : undefined
