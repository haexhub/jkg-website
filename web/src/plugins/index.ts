import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { searchPlugin } from '@payloadcms/plugin-search'
import { Plugin } from 'payload'
import { revalidateRedirects } from '@/hooks/revalidateRedirects'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { searchFields } from '@/search/fieldOverrides'
import { beforeSyncWithSearch } from '@/search/beforeSync'

import { Page, Post } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'
import { pagePath, postPath } from '@/utilities/paths'
import { redaktion } from '@/access/roles'

const SITE_NAME = 'Johannes-Kepler-Gymnasium Chemnitz'

const generateTitle: GenerateTitle<Post | Page> = ({ doc }) => {
  return doc?.title ? `${doc.title} | ${SITE_NAME}` : SITE_NAME
}

const generateURL: GenerateURL<Post | Page> = ({ doc, collectionConfig }) => {
  const url = getServerSideURL()
  if (!doc?.slug) return url
  return collectionConfig?.slug === 'posts' ? `${url}${postPath(doc.slug)}` : `${url}${pagePath(doc as Page)}`
}

export const plugins: Plugin[] = [
  redirectsPlugin({
    collections: ['pages', 'posts'],
    overrides: {
      labels: { singular: 'Weiterleitung', plural: 'Weiterleitungen' },
      admin: { group: 'Website' },
      access: { read: redaktion, create: redaktion, update: redaktion, delete: redaktion },
      // @ts-expect-error - This is a valid override, mapped fields don't resolve to the same type
      fields: ({ defaultFields }) => {
        // Das Plugin bringt keine deutschen Texte mit → Beschriftungen selbst setzen
        const labels: Record<string, string> = {
          type: 'Art des Ziels',
          reference: 'Seite / Beitrag',
          url: 'Adresse',
        }
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'from') {
            return {
              ...field,
              label: 'Alte Adresse',
              admin: {
                description: 'z. B. /blog/alter-beitrag',
              },
            }
          }
          if ('name' in field && field.name === 'to' && field.type === 'group') {
            return {
              ...field,
              label: 'Weiterleiten nach',
              fields: field.fields.map((sub) => {
                if (!('name' in sub) || !labels[sub.name]) return sub
                if (sub.name === 'type' && sub.type === 'radio') {
                  return {
                    ...sub,
                    label: labels.type,
                    options: [
                      { label: 'Interne Seite', value: 'reference' },
                      { label: 'Adresse', value: 'custom' },
                    ],
                  }
                }
                return { ...sub, label: labels[sub.name] }
              }),
            }
          }
          return field
        })
      },
      hooks: {
        afterChange: [revalidateRedirects],
      },
    },
  }),
  nestedDocsPlugin({
    collections: ['categories', 'pages'],
    generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
  }),
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formSubmissionOverrides: {
      labels: { singular: 'Formular-Eingang', plural: 'Formular-Eingänge' },
      admin: { group: 'Website' },
      // Eingänge enthalten personenbezogene Daten → nur Redaktion
      access: { create: () => true, read: redaktion, update: redaktion, delete: redaktion },
    },
    formOverrides: {
      labels: { singular: 'Formular', plural: 'Formulare' },
      admin: { group: 'Website' },
      access: { read: () => true, create: redaktion, update: redaktion, delete: redaktion },
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
  }),
  searchPlugin({
    collections: ['posts'],
    beforeSync: beforeSyncWithSearch,
    searchOverrides: {
      labels: { singular: 'Suchergebnis', plural: 'Suchindex' },
      admin: { group: 'Verwaltung', hidden: true },
      fields: ({ defaultFields }) => {
        return [...defaultFields, ...searchFields]
      },
    },
  }),
]
