import type { CollectionConfig } from 'payload'

import { anyone, redaktion } from '../access/roles'
import { slugField } from 'payload'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Kategorie', plural: 'Kategorien' },
  access: {
    create: redaktion,
    delete: redaktion,
    read: anyone,
    update: redaktion,
  },
  admin: {
    useAsTitle: 'title',
    group: 'Inhalte',
  },
  fields: [
    {
      name: 'title',
      label: 'Name',
      type: 'text',
      required: true,
    },
    {
      name: 'color',
      label: 'Farbe',
      type: 'select',
      defaultValue: 'orange',
      options: [
        { label: 'Orange', value: 'orange' },
        { label: 'Blau', value: 'blue' },
        { label: 'Grün', value: 'green' },
        { label: 'Violett', value: 'violet' },
        { label: 'Grau', value: 'gray' },
      ],
    },
    {
      name: 'wpId',
      type: 'number',
      index: true,
      admin: { hidden: true },
    },
    slugField({
      position: undefined,
    }),
  ],
}
