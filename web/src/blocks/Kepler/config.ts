import type { Block } from 'payload'

import { link } from '@/fields/link'

export const Kepler: Block = {
  slug: 'kepler',
  interfaceName: 'KeplerBlock',
  labels: { singular: 'Kepler-Abschnitt (Planetenbahnen)', plural: 'Kepler-Abschnitte' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'kicker', label: 'Dachzeile', type: 'text', defaultValue: 'Unser Namensgeber', admin: { width: '50%' } },
        { name: 'quoteAuthor', label: 'Zitat von', type: 'text', defaultValue: 'Johannes Kepler (1571–1630)', admin: { width: '50%' } },
      ],
    },
    {
      name: 'quote',
      label: 'Zitat',
      type: 'textarea',
      required: true,
      defaultValue: 'Das Beste findet sich dort, wo sich Fleiß mit Begabung verbindet.',
    },
    {
      name: 'text',
      label: 'Text',
      type: 'textarea',
      defaultValue:
        'Kepler entdeckte, dass die Planeten auf Ellipsen um die Sonne laufen – nahe der Sonne schneller, weiter draußen langsamer, und je größer die Bahn, desto länger dauert ein Umlauf. Die Animation zeigt unser Sonnensystem auf seinen echten Bahnen, ausgehend von der heutigen Stellung der Planeten.',
    },
    { name: 'enableLink', label: 'Link anzeigen', type: 'checkbox' },
    link({
      appearances: false,
      overrides: { admin: { condition: (_: unknown, s: { enableLink?: boolean }) => Boolean(s?.enableLink) } },
    }),
  ],
}
