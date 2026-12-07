import { germanSlugify } from '@/utilities/slugify'
import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import { revalidatePath } from 'next/cache'
import { slugField } from 'payload'

import {
  editorialCreate,
  editorialDelete,
  editorialRead,
  editorialUpdate,
} from '../../access/roles'
import {
  createdByField,
  notifyOnReviewChange,
  reviewFields,
  setReviewStatusOnPublish,
} from '../../fields/editorial'
import { EVENTS_BASE, eventPath } from '../../utilities/paths'

const revalidateEvent: CollectionAfterChangeHook = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) {
    revalidatePath('/')
    revalidatePath(EVENTS_BASE)
    revalidatePath(eventPath(doc.slug))
  }
  return doc
}

export const Events: CollectionConfig<'events'> = {
  slug: 'events',
  labels: { singular: 'Termin', plural: 'Termine' },
  access: {
    create: editorialCreate,
    delete: editorialDelete,
    read: editorialRead,
    update: editorialUpdate,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    startDate: true,
    endDate: true,
    allDay: true,
    location: true,
  },
  defaultSort: '-startDate',
  admin: {
    group: 'Inhalte',
    useAsTitle: 'title',
    defaultColumns: ['title', 'startDate', 'location', 'reviewStatus', '_status'],
  },
  fields: [
    {
      name: 'title',
      label: 'Titel',
      type: 'text',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          label: 'Beginn',
          type: 'date',
          required: true,
          index: true,
          admin: {
            width: '50%',
            date: {
              pickerAppearance: 'dayAndTime',
              displayFormat: 'dd.MM.yyyy HH:mm',
              timeIntervals: 15,
            },
          },
        },
        {
          name: 'endDate',
          label: 'Ende (optional)',
          type: 'date',
          admin: {
            width: '50%',
            date: {
              pickerAppearance: 'dayAndTime',
              displayFormat: 'dd.MM.yyyy HH:mm',
              timeIntervals: 15,
            },
          },
          validate: (
            value: Date | string | null | undefined,
            { siblingData }: { siblingData: { startDate?: string } },
          ) => {
            if (
              value &&
              siblingData?.startDate &&
              new Date(value) < new Date(siblingData.startDate)
            ) {
              return 'Das Ende muss nach dem Beginn liegen.'
            }
            return true
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'allDay',
          label: 'Ganztägig',
          type: 'checkbox',
          admin: { width: '30%' },
        },
        {
          name: 'location',
          label: 'Ort',
          type: 'text',
          admin: { width: '70%', placeholder: 'z. B. Aula, Humboldtplatz 1' },
        },
      ],
    },
    {
      name: 'summary',
      label: 'Kurzbeschreibung',
      type: 'textarea',
      maxLength: 240,
    },
    {
      name: 'content',
      label: 'Ausführliche Beschreibung (optional)',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => [
          ...rootFeatures,
          FixedToolbarFeature(),
          InlineToolbarFeature(),
        ],
      }),
    },
    {
      name: 'image',
      label: 'Bild (optional)',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'highlight',
      label: 'Hervorheben (z. B. Tag der offenen Tür)',
      type: 'checkbox',
      admin: { position: 'sidebar' },
    },
    {
      name: 'relatedPost',
      label: 'Zugehöriger News-Beitrag',
      type: 'relationship',
      relationTo: 'posts',
      admin: { position: 'sidebar' },
    },
    {
      // Von einem Beitrag erzeugt (Zeilen-ID im Feld „Termin“ des Beitrags) → wird von dort gepflegt
      name: 'sourceRow',
      type: 'text',
      index: true,
      admin: { hidden: true },
    },
    { name: 'wpId', type: 'number', index: true, admin: { hidden: true } },
    ...reviewFields,
    createdByField,
    slugField({ slugify: germanSlugify }),
  ],
  hooks: {
    beforeChange: [setReviewStatusOnPublish],
    afterChange: [revalidateEvent, notifyOnReviewChange('den Termin', 'events')],
  },
  versions: {
    drafts: {
      schedulePublish: true,
    },
    maxPerDoc: 20,
  },
}
