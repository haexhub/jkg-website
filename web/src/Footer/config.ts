import type { GlobalConfig } from 'payload'

import { anyone, redaktion } from '@/access/roles'
import { link } from '@/fields/link'
import { revalidateFooter } from './hooks/revalidateFooter'

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Fußzeile & Kontakt',
  admin: { group: 'Website' },
  access: {
    read: anyone,
    update: redaktion,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'address',
          label: 'Adresse',
          type: 'textarea',
          defaultValue: 'Humboldtplatz 1\n09130 Chemnitz',
          admin: { width: '40%' },
        },
        { name: 'phone', label: 'Telefon', type: 'text', admin: { width: '30%' } },
        { name: 'email', label: 'E-Mail', type: 'email', admin: { width: '30%' } },
      ],
    },
    {
      name: 'columns',
      label: 'Link-Spalten',
      type: 'array',
      maxRows: 4,
      admin: { initCollapsed: true },
      fields: [
        { name: 'title', label: 'Spaltenüberschrift', type: 'text', required: true },
        {
          name: 'links',
          label: 'Links',
          type: 'array',
          fields: [link({ appearances: false })],
        },
      ],
    },
    {
      name: 'navItems',
      label: 'Rechtliches (Impressum, Datenschutz, …)',
      type: 'array',
      maxRows: 6,
      fields: [link({ appearances: false })],
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/Footer/RowLabel#RowLabel',
        },
      },
    },
  ],
  hooks: {
    afterChange: [revalidateFooter],
  },
}
