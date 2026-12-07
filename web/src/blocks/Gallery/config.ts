import type { Block } from 'payload'

export const Gallery: Block = {
  slug: 'gallery',
  interfaceName: 'GalleryBlock',
  labels: { singular: 'Bildergalerie', plural: 'Bildergalerien' },
  fields: [
    {
      name: 'images',
      label: 'Bilder',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      required: true,
      admin: {
        description: 'Mehrere Bilder auf einmal hochladen oder auswählen. Reihenfolge per Drag & Drop.',
      },
    },
    {
      name: 'columns',
      label: 'Spalten',
      type: 'select',
      defaultValue: '3',
      options: [
        { label: '2 Spalten', value: '2' },
        { label: '3 Spalten', value: '3' },
        { label: '4 Spalten', value: '4' },
      ],
    },
  ],
}
