import type { CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

import { anyone, loggedIn, redaktionOrOwner } from '../access/roles'
import { createdByField } from '../fields/editorial'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Datei', plural: 'Medien' },
  folders: true,
  admin: {
    group: 'Inhalte',
    defaultColumns: ['filename', 'alt', 'createdBy', 'updatedAt'],
  },
  access: {
    create: loggedIn,
    delete: redaktionOrOwner,
    read: anyone,
    update: redaktionOrOwner,
  },
  fields: [
    {
      name: 'alt',
      label: 'Bildbeschreibung (Alternativtext)',
      type: 'text',
      admin: {
        description:
          'Was ist auf dem Bild zu sehen? Wichtig für blinde Menschen und Suchmaschinen. Z. B. „Chor beim Weihnachtskonzert in der Markuskirche“.',
      },
    },
    {
      name: 'credit',
      label: 'Foto: (Urheber/in)',
      type: 'text',
    },
    createdByField,
    {
      name: 'wpSource',
      type: 'text',
      index: true,
      admin: { hidden: true },
    },
    {
      name: 'caption',
      label: 'Bildunterschrift',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
  ],
  upload: {
    // Upload to the public/media directory in Next.js making them publicly accessible even outside of Payload
    staticDir: path.resolve(dirname, '../../public/media'),
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    // Riesige Handyfotos beim Hochladen verkleinern (spart Speicher, Seiten laden schneller)
    resizeOptions: {
      width: 2560,
      height: 2560,
      fit: 'inside',
      withoutEnlargement: true,
    },
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
      },
      {
        name: 'square',
        width: 500,
        height: 500,
      },
      {
        name: 'small',
        width: 600,
      },
      {
        name: 'medium',
        width: 900,
      },
      {
        name: 'large',
        width: 1400,
      },
      {
        name: 'xlarge',
        width: 1920,
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
      },
    ],
  },
}
