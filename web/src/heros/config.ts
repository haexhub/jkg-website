import type { Field } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { linkGroup } from '@/fields/linkGroup'

export const hero: Field = {
  name: 'hero',
  type: 'group',
  fields: [
    {
      name: 'type',
      type: 'select',
      defaultValue: 'lowImpact',
      label: 'Art des Kopfbereichs',
      options: [
        { label: 'Keiner', value: 'none' },
        { label: 'Startseite (Text + großes Foto)', value: 'home' },
        { label: 'Großes Bild', value: 'highImpact' },
        { label: 'Bild unter dem Text', value: 'mediumImpact' },
        { label: 'Nur Text (Standard für Unterseiten)', value: 'lowImpact' },
      ],
      required: true,
    },
    {
      name: 'eyebrow',
      label: 'Dachzeile',
      type: 'text',
      admin: {
        condition: (_, { type } = {}) => ['home', 'lowImpact'].includes(type),
        placeholder: 'z. B. MINT-EC-Schule · Begabtenförderung',
      },
    },
    {
      name: 'richText',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [
            ...rootFeatures,
            HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
            FixedToolbarFeature(),
            InlineToolbarFeature(),
          ]
        },
      }),
      label: 'Text',
      admin: {
        description: 'Tipp: Fett markierte Wörter in der Überschrift erscheinen kursiv und blau.',
      },
    },
    linkGroup({
      overrides: {
        label: 'Buttons',
        maxRows: 2,
      },
    }),
    {
      name: 'media',
      label: 'Bild',
      type: 'upload',
      admin: {
        condition: (_, { type } = {}) => ['highImpact', 'mediumImpact', 'home'].includes(type),
        description: 'Bei „Startseite“: am besten ein breites Foto der Schule (mind. 1600 px breit).',
      },
      relationTo: 'media',
      validate: (value: unknown, { siblingData }: { siblingData: { type?: string } }) => {
        if (!value && ['highImpact', 'mediumImpact'].includes(siblingData?.type ?? '')) {
          return 'Für diese Art des Kopfbereichs wird ein Bild benötigt.'
        }
        return true
      },
    },
  ],
  label: false,
}
