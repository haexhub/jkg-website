import type { Block } from 'payload'

import { link } from '@/fields/link'

export const FeatureCards: Block = {
  slug: 'featureCards',
  interfaceName: 'FeatureCardsBlock',
  labels: { singular: 'Profilkarten', plural: 'Profilkarten' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'kicker', label: 'Dachzeile', type: 'text', admin: { width: '50%' } },
        { name: 'heading', label: 'Überschrift', type: 'text', admin: { width: '50%' } },
      ],
    },
    {
      name: 'dark',
      label: 'Dunkler Hintergrund',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'cards',
      label: 'Karten',
      type: 'array',
      minRows: 1,
      maxRows: 8,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'highlight', label: 'Großer Text', type: 'text', admin: { width: '30%', placeholder: 'z. B. MINT' } },
            { name: 'title', label: 'Titel', type: 'text', required: true, admin: { width: '70%' } },
          ],
        },
        { name: 'text', label: 'Text', type: 'textarea' },
        {
          name: 'enableLink',
          label: 'Verlinken',
          type: 'checkbox',
        },
        link({
          appearances: false,
          disableLabel: true,
          overrides: { admin: { condition: (_: unknown, s: { enableLink?: boolean }) => Boolean(s?.enableLink) } },
        }),
      ],
    },
    {
      name: 'badges',
      label: 'Partner & Netzwerke (Textabzeichen)',
      type: 'array',
      fields: [{ name: 'label', label: 'Name', type: 'text', required: true }],
    },
  ],
}
