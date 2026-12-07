import type { Block } from 'payload'

export const MediaBlock: Block = {
  slug: 'mediaBlock',
  interfaceName: 'MediaBlock',
  labels: { singular: 'Bild / Video', plural: 'Bilder / Videos' },
  fields: [
    {
      name: 'media',
      label: 'Datei',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
  ],
}
