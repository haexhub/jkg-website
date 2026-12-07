import type { CollectionConfig, Where } from 'payload'

import { hasRole, isRedaktionUser, ROLES } from '../../access/roles'

const roleLabels: Record<(typeof ROLES)[number], string> = {
  admin: 'Admin (Schuladmin)',
  redaktion: 'Redaktion (darf veröffentlichen)',
  autor: 'Autor/in (schreibt Entwürfe)',
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Benutzer', plural: 'Benutzer' },
  access: {
    // Alle Rollen dürfen sich im Admin-Bereich anmelden.
    admin: ({ req: { user } }) => Boolean(user),
    // Redaktion darf neue Konten anlegen (z. B. für Schüler-AGs); diese sind immer Autor/innen.
    create: ({ req: { user } }) => isRedaktionUser(user),
    read: ({ req: { user } }) => {
      if (!user) return false
      if (isRedaktionUser(user)) return true
      return { id: { equals: user.id } }
    },
    update: ({ req: { user } }) => {
      if (!user) return false
      if (hasRole(user, 'admin')) return true
      if (hasRole(user, 'redaktion')) {
        const where: Where = { or: [{ id: { equals: user.id } }, { role: { equals: 'autor' } }] }
        return where
      }
      return { id: { equals: user.id } }
    },
    delete: ({ req: { user } }) => {
      if (hasRole(user, 'admin')) return true
      if (hasRole(user, 'redaktion')) return { role: { equals: 'autor' } }
      return false
    },
  },
  admin: {
    defaultColumns: ['name', 'email', 'role', 'gruppe'],
    useAsTitle: 'name',
    group: 'Verwaltung',
  },
  auth: {
    tokenExpiration: 60 * 60 * 8, // 8 Stunden
    maxLoginAttempts: 8,
    lockTime: 10 * 60 * 1000,
  },
  fields: [
    {
      name: 'name',
      label: 'Name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      label: 'Rolle',
      type: 'select',
      required: true,
      defaultValue: 'autor',
      saveToJWT: true,
      index: true,
      options: ROLES.map((value) => ({ value, label: roleLabels[value] })),
      access: {
        // Nur Admins vergeben Rollen. Von der Redaktion angelegte Konten bleiben „Autor/in“.
        create: ({ req: { user } }) => hasRole(user, 'admin'),
        update: ({ req: { user } }) => hasRole(user, 'admin'),
      },
      admin: { position: 'sidebar' },
    },
    {
      name: 'gruppe',
      label: 'Klasse / Fachbereich / AG',
      type: 'text',
      admin: {
        description: 'z. B. „10b“, „Fachschaft Musik“, „Schülerzeitung“. Wird nicht öffentlich angezeigt.',
      },
    },
  ],
  hooks: {
    beforeChange: [
      // Das allererste Konto wird automatisch Admin, sonst sperrt man sich aus.
      async ({ data, operation, req }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req })
          if (totalDocs === 0) data.role = 'admin'
        }
        return data
      },
    ],
  },
  timestamps: true,
}
