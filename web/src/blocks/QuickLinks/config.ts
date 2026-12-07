import type { Block } from 'payload'

import { link } from '@/fields/link'

export const QUICK_LINK_ICONS = [
  { label: 'Kalender', value: 'calendar' },
  { label: 'Essen', value: 'utensils' },
  { label: 'Uhr', value: 'clock' },
  { label: 'Brief', value: 'mail' },
  { label: 'Personen', value: 'users' },
  { label: 'Buch', value: 'book' },
  { label: 'Download', value: 'download' },
  { label: 'Smartphone', value: 'smartphone' },
  { label: 'Info', value: 'info' },
  { label: 'Karte', value: 'map' },
] as const

export const QuickLinks: Block = {
  slug: 'quickLinks',
  interfaceName: 'QuickLinksBlock',
  labels: { singular: 'Schnellzugriff', plural: 'Schnellzugriffe' },
  fields: [
    {
      name: 'overlapHero',
      label: 'Als Leiste direkt unter dem Kopfbereich (volle Breite)',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'items',
      label: 'Kacheln',
      type: 'array',
      minRows: 1,
      maxRows: 8,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'title', label: 'Titel', type: 'text', required: true, admin: { width: '40%' } },
            { name: 'text', label: 'Untertitel', type: 'text', admin: { width: '40%' } },
            {
              name: 'icon',
              label: 'Symbol',
              type: 'select',
              defaultValue: 'info',
              options: [...QUICK_LINK_ICONS],
              admin: { width: '20%' },
            },
          ],
        },
        link({ appearances: false, disableLabel: true }),
      ],
    },
  ],
}
