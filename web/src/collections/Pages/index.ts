import { germanSlugify } from '@/utilities/slugify'
import type { CollectionConfig } from 'payload'

import { loggedInOrPublished, redaktion } from '../../access/roles'
import { Archive } from '../../blocks/ArchiveBlock/config'
import { CallToAction } from '../../blocks/CallToAction/config'
import { Content } from '../../blocks/Content/config'
import { Downloads } from '../../blocks/Downloads/config'
import { FeatureCards } from '../../blocks/FeatureCards/config'
import { Kepler } from '../../blocks/Kepler/config'
import { Gallery } from '../../blocks/Gallery/config'
import { NewsEvents } from '../../blocks/NewsEvents/config'
import { QuickLinks } from '../../blocks/QuickLinks/config'
import { FormBlock } from '../../blocks/Form/config'
import { MediaBlock } from '../../blocks/MediaBlock/config'
import { hero } from '@/heros/config'
import { slugField } from 'payload'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { pagePath } from '../../utilities/paths'
import type { Page } from '../../payload-types'
import { revalidateDelete, revalidatePage } from './hooks/revalidatePage'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

export const Pages: CollectionConfig<'pages'> = {
  slug: 'pages',
  labels: { singular: 'Seite', plural: 'Seiten' },
  access: {
    create: redaktion,
    delete: redaktion,
    read: loggedInOrPublished,
    update: redaktion,
  },
  // This config controls what's populated by default when a page is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'pages'>
  defaultPopulate: {
    title: true,
    slug: true,
    breadcrumbs: true,
  },
  admin: {
    group: 'Inhalte',
    defaultColumns: ['title', 'slug', 'parent', '_status', 'updatedAt'],
    description:
      'Feste Seiten wie „Das sind wir“ oder „Hausordnung“. Über „Übergeordnete Seite“ entsteht die Menü-Hierarchie und die Adresse (z. B. /die-schule/hausordnung).',
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          path: data?.slug ? pagePath(data as Partial<Page>) : undefined,
          collection: 'pages',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        path: data?.slug ? pagePath(data as Partial<Page>) : undefined,
        collection: 'pages',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      label: 'Titel',
      type: 'text',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [hero],
          label: 'Kopfbereich',
        },
        {
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              label: 'Inhaltsblöcke',
              blocks: [
                Content,
                MediaBlock,
                Gallery,
                Downloads,
                CallToAction,
                QuickLinks,
                NewsEvents,
                FeatureCards,
                Kepler,
                Archive,
                FormBlock,
              ],
              required: true,
              admin: {
                initCollapsed: true,
              },
            },
          ],
          label: 'Inhalt',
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
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'publishedAt',
      label: 'Veröffentlicht am',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'wpId',
      type: 'number',
      index: true,
      admin: { hidden: true },
    },
    // Eindeutig muss nur die vollständige Adresse sein (Slug + übergeordnete Seite), wie bei WordPress.
    slugField({ slugify: germanSlugify, disableUnique: true }),
  ],
  hooks: {
    afterChange: [revalidatePage],
    beforeChange: [populatePublishedAt],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 100, // We set this interval for optimal live preview
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
