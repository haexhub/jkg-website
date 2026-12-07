import { germanSlugify } from '@/utilities/slugify'
import type { CollectionConfig } from 'payload'

import {
  BlocksFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import {
  editorialCreate,
  editorialDelete,
  editorialRead,
  editorialUpdate,
} from '../../access/roles'
import { Banner } from '../../blocks/Banner/config'
import { Downloads } from '../../blocks/Downloads/config'
import { Gallery } from '../../blocks/Gallery/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import {
  createdByField,
  notifyOnReviewChange,
  reviewFields,
  setReviewStatusOnPublish,
} from '../../fields/editorial'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateDelete, revalidatePost } from './hooks/revalidatePost'
import { deletePostEvents, syncPostEvents } from './hooks/syncEvents'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import { slugField } from 'payload'

export const Posts: CollectionConfig<'posts'> = {
  slug: 'posts',
  labels: { singular: 'News-Beitrag', plural: 'Kepler-News' },
  access: {
    create: editorialCreate,
    delete: editorialDelete,
    read: editorialRead,
    update: editorialUpdate,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    categories: true,
    excerpt: true,
    heroImage: true,
    publishedAt: true,
    meta: {
      image: true,
      description: true,
    },
  },
  admin: {
    group: 'Inhalte',
    defaultColumns: ['title', 'reviewStatus', '_status', 'publishedAt', 'createdBy'],
    listSearchableFields: ['title', 'excerpt'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'posts',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'posts',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      label: 'Überschrift',
      type: 'text',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Inhalt',
          fields: [
            {
              name: 'heroImage',
              label: 'Titelbild',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description:
                  'Wird auf der Startseite und über dem Beitrag angezeigt. Querformat wirkt am besten.',
              },
            },
            {
              name: 'excerpt',
              label: 'Kurzfassung',
              type: 'textarea',
              maxLength: 300,
              admin: {
                description:
                  'Ein bis zwei Sätze für die Vorschau-Kachel. Leer lassen = Anfang des Textes.',
              },
            },
            {
              name: 'eventDates',
              label: 'Termin – erscheint automatisch im Kalender',
              type: 'array',
              labels: { singular: 'Termin', plural: 'Termine' },
              admin: {
                description:
                  'Kündigt der Beitrag eine Veranstaltung oder Frist an? Datum hier eintragen – nach dem Veröffentlichen steht sie im Kalender und auf der Startseite. Kein zweites Eintragen nötig.',
                initCollapsed: false,
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'startDate',
                      label: 'Beginn',
                      type: 'date',
                      required: true,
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
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'allDay',
                      label: 'Ganztägig / ohne Uhrzeit',
                      type: 'checkbox',
                      admin: { width: '30%' },
                    },
                    {
                      name: 'location',
                      label: 'Ort (optional)',
                      type: 'text',
                      admin: { width: '70%', placeholder: 'z. B. Aula, Humboldtplatz 1' },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'title',
                      label: 'Eigener Titel im Kalender (optional)',
                      type: 'text',
                      admin: { width: '70%', placeholder: 'Leer = Überschrift des Beitrags' },
                    },
                    {
                      name: 'highlight',
                      label: 'Hervorheben',
                      type: 'checkbox',
                      admin: { width: '30%' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'content',
              label: 'Text',
              type: 'richText',
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
                    BlocksFeature({ blocks: [MediaBlock, Gallery, Downloads, Banner] }),
                    FixedToolbarFeature(),
                    InlineToolbarFeature(),
                    HorizontalRuleFeature(),
                  ]
                },
              }),
              required: true,
            },
          ],
        },
        {
          name: 'meta',
          label: 'Suchmaschinen (SEO)',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),
            MetaDescriptionField({}),
            PreviewField({
              hasGenerateFn: true,
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'categories',
      label: 'Kategorien',
      type: 'relationship',
      admin: {
        position: 'sidebar',
      },
      hasMany: true,
      relationTo: 'categories',
    },
    {
      name: 'byline',
      label: 'Autorenzeile (öffentlich)',
      type: 'text',
      admin: {
        position: 'sidebar',
        description:
          'z. B. „Fachschaft Musik“ oder „Klasse 8a“. Bitte keine vollen Namen von Schüler/innen.',
      },
    },
    {
      name: 'publishedAt',
      label: 'Veröffentlicht am',
      type: 'date',
      index: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
          displayFormat: 'dd.MM.yyyy HH:mm',
        },
        position: 'sidebar',
      },
      hooks: {
        beforeChange: [
          ({ siblingData, value }) => {
            if (siblingData._status === 'published' && !value) {
              return new Date()
            }
            return value
          },
        ],
      },
    },
    {
      name: 'relatedPosts',
      label: 'Passende Beiträge',
      type: 'relationship',
      admin: {
        position: 'sidebar',
      },
      filterOptions: ({ id }) => {
        return {
          id: {
            not_in: [id],
          },
        }
      },
      hasMany: true,
      relationTo: 'posts',
    },
    ...reviewFields,
    createdByField,
    {
      name: 'wpId',
      type: 'number',
      index: true,
      admin: { hidden: true },
    },
    slugField({ slugify: germanSlugify }),
  ],
  hooks: {
    beforeChange: [setReviewStatusOnPublish],
    afterChange: [revalidatePost, syncPostEvents, notifyOnReviewChange('den Beitrag', 'posts')],
    afterDelete: [revalidateDelete, deletePostEvents],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 375,
      },
      schedulePublish: true,
    },
    maxPerDoc: 30,
  },
}
