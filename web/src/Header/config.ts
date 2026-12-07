import type { GlobalConfig } from 'payload'

import { anyone, redaktion } from '@/access/roles'
import { link } from '@/fields/link'
import { revalidateHeader } from './hooks/revalidateHeader'

export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Kopfzeile & Menü',
  admin: { group: 'Website' },
  access: {
    read: anyone,
    update: redaktion,
  },
  fields: [
    {
      name: 'logo',
      label: 'Logo (optional)',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Ohne Logo wird die orange „JKG“-Marke angezeigt. Am besten SVG oder PNG mit transparentem Hintergrund.' },
    },
    {
      name: 'topLinks',
      label: 'Kleine Links ganz oben (z. B. Logins, Newsletter)',
      type: 'array',
      maxRows: 6,
      admin: { initCollapsed: true },
      fields: [link({ appearances: false })],
    },
    {
      name: 'navItems',
      label: 'Hauptmenü',
      type: 'array',
      maxRows: 7,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/Header/RowLabel#RowLabel',
        },
      },
      fields: [
        link({ appearances: false }),
        {
          name: 'children',
          label: 'Untermenü',
          type: 'array',
          admin: { initCollapsed: true },
          fields: [link({ appearances: false })],
        },
      ],
    },
    {
      name: 'cta',
      label: 'Button rechts im Menü',
      type: 'group',
      fields: [
        { name: 'enabled', label: 'Anzeigen', type: 'checkbox', defaultValue: true },
        link({
          appearances: false,
          overrides: { admin: { condition: (_: unknown, s: { enabled?: boolean }) => Boolean(s?.enabled) } },
        }),
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateHeader],
  },
}
