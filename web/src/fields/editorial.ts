import type { CollectionAfterChangeHook, CollectionBeforeChangeHook, Field } from 'payload'

import { hasRole, isRedaktionUser } from '@/access/roles'
import { getServerSideURL } from '@/utilities/getURL'

/**
 * Felder für den Freigabe-Workflow:
 * Autor schreibt → „Zur Prüfung einreichen“ → Redaktion veröffentlicht oder bittet um Überarbeitung.
 */
export const REVIEW_STATUS = [
  { label: 'In Arbeit', value: 'entwurf' },
  { label: 'Zur Prüfung eingereicht', value: 'pruefung' },
  { label: 'Bitte überarbeiten', value: 'ueberarbeiten' },
  { label: 'Freigegeben', value: 'freigegeben' },
] as const

export const createdByField: Field = {
  name: 'createdBy',
  label: 'Erstellt von',
  type: 'relationship',
  relationTo: 'users',
  index: true,
  admin: {
    position: 'sidebar',
    readOnly: true,
  },
  access: {
    // Nur Admins dürfen den Ersteller nachträglich ändern (z. B. beim Import).
    update: ({ req: { user } }) => hasRole(user, 'admin'),
  },
  hooks: {
    beforeChange: [
      ({ req, operation, value }) => {
        if (operation === 'create' && !value && req.user) return req.user.id
        return value
      },
    ],
  },
}

export const reviewFields: Field[] = [
  {
    name: 'reviewStatus',
    label: 'Freigabe-Status',
    type: 'select',
    defaultValue: 'entwurf',
    index: true,
    options: [...REVIEW_STATUS],
    admin: {
      position: 'sidebar',
      description:
        'Fertig? Auf „Zur Prüfung eingereicht“ stellen und speichern – die Redaktion wird benachrichtigt.',
    },
  },
  {
    name: 'reviewNote',
    label: 'Anmerkung der Redaktion',
    type: 'textarea',
    admin: {
      position: 'sidebar',
      condition: (data) => data?.reviewStatus === 'ueberarbeiten' || Boolean(data?.reviewNote),
    },
    access: {
      update: ({ req: { user } }) => isRedaktionUser(user),
    },
  },
]

/** Beim Veröffentlichen den Status automatisch auf „Freigegeben“ setzen. */
export const setReviewStatusOnPublish: CollectionBeforeChangeHook = ({ data }) => {
  if (data?._status === 'published') {
    data.reviewStatus = 'freigegeben'
  }
  return data
}

/**
 * Benachrichtigt per E-Mail:
 * - die Redaktion, wenn ein Beitrag zur Prüfung eingereicht wird
 * - die Autorin/den Autor, wenn die Redaktion um Überarbeitung bittet oder freigibt
 * Ohne konfigurierten SMTP-Server schreibt Payload die Mails nur ins Log.
 */
export const notifyOnReviewChange =
  (collectionLabel: string, collectionSlug: string): CollectionAfterChangeHook =>
  async ({ doc, previousDoc, req }) => {
    if (req.context?.disableNotifications) return doc
    const prev = previousDoc?.reviewStatus
    const next = doc?.reviewStatus
    if (!next || prev === next) return doc

    const adminUrl = `${getServerSideURL()}/admin/collections/${collectionSlug}/${doc.id}`
    const title = doc.title || 'Ohne Titel'

    try {
      if (next === 'pruefung') {
        const editors = await req.payload.find({
          collection: 'users',
          where: { role: { in: ['admin', 'redaktion'] } },
          limit: 200,
          pagination: false,
          depth: 0,
          req,
        })
        const to = editors.docs.map((u) => u.email).filter(Boolean)
        if (to.length) {
          await req.payload.sendEmail({
            to,
            subject: `[JKG-Website] Zur Prüfung: ${title}`,
            text: `${req.user?.name || 'Jemand'} hat ${collectionLabel} „${title}“ zur Prüfung eingereicht.\n\nJetzt ansehen und freigeben:\n${adminUrl}`,
          })
        }
      }

      if ((next === 'ueberarbeiten' || next === 'freigegeben') && doc.createdBy) {
        const authorId = typeof doc.createdBy === 'object' ? doc.createdBy.id : doc.createdBy
        if (authorId && authorId !== req.user?.id) {
          const author = await req.payload.findByID({
            collection: 'users',
            id: authorId,
            depth: 0,
            req,
          })
          if (author?.email) {
            const msg =
              next === 'freigegeben'
                ? `Dein Beitrag „${title}“ wurde freigegeben und ist jetzt auf der Website zu sehen. Danke!`
                : `Die Redaktion bittet dich, „${title}“ zu überarbeiten.\n\nAnmerkung: ${doc.reviewNote || '–'}\n\n${adminUrl}`
            await req.payload.sendEmail({
              to: author.email,
              subject: `[JKG-Website] ${next === 'freigegeben' ? 'Freigegeben' : 'Bitte überarbeiten'}: ${title}`,
              text: msg,
            })
          }
        }
      }
    } catch (err) {
      req.payload.logger.error({ err, msg: 'Benachrichtigung konnte nicht gesendet werden' })
    }

    return doc
  }
