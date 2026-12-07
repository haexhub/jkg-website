import type { Block } from 'payload'

export const NewsEvents: Block = {
  slug: 'newsEvents',
  interfaceName: 'NewsEventsBlock',
  labels: { singular: 'Aktuelles & Termine', plural: 'Aktuelles & Termine' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'kicker', label: 'Dachzeile', type: 'text', defaultValue: 'Kepler-News', admin: { width: '50%' } },
        { name: 'heading', label: 'Überschrift', type: 'text', defaultValue: 'Aus dem Schulleben', admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'postsLimit',
          label: 'Anzahl Beiträge',
          type: 'number',
          defaultValue: 5,
          min: 1,
          max: 12,
          admin: { width: '33%' },
        },
        {
          name: 'showEvents',
          label: 'Termine anzeigen',
          type: 'checkbox',
          defaultValue: true,
          admin: { width: '33%' },
        },
        {
          name: 'eventsLimit',
          label: 'Anzahl Termine',
          type: 'number',
          defaultValue: 5,
          min: 1,
          max: 10,
          admin: { width: '33%', condition: (_, s) => Boolean(s?.showEvents) },
        },
      ],
    },
    {
      name: 'categories',
      label: 'Nur diese Kategorien (leer = alle)',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
    },
  ],
}
