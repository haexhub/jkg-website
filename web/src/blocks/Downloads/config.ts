import type { Block } from 'payload'

export const Downloads: Block = {
  slug: 'downloads',
  interfaceName: 'DownloadsBlock',
  labels: { singular: 'Download-Liste', plural: 'Download-Listen' },
  fields: [
    {
      name: 'heading',
      label: 'Überschrift',
      type: 'text',
    },
    {
      name: 'files',
      label: 'Dateien',
      type: 'array',
      minRows: 1,
      fields: [
        {
          name: 'file',
          label: 'Datei (PDF, Word, …)',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'label',
          label: 'Anzeigename',
          type: 'text',
          admin: { description: 'Leer lassen = Dateiname' },
        },
      ],
    },
  ],
}
