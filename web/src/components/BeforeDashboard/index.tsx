import type { ServerProps, Where } from 'payload'
import Link from 'next/link'
import React from 'react'

import { isRedaktionUser } from '@/access/roles'
import './index.scss'

const baseClass = 'jkg-dashboard'

type Row = {
  id: number | string
  title?: string | null
  updatedAt: string
  reviewStatus?: string | null
  collection: 'posts' | 'events'
}

const statusLabel: Record<string, string> = {
  entwurf: 'In Arbeit',
  pruefung: 'Zur Prüfung',
  ueberarbeiten: 'Bitte überarbeiten',
  freigegeben: 'Freigegeben',
}

const fmt = (d: string) =>
  new Date(d).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin' })

const BeforeDashboard = async ({ payload, user }: ServerProps) => {
  if (!user) return null
  const isEditor = isRedaktionUser(user as { id: number; role?: 'admin' | 'redaktion' | 'autor' })

  const where: Where = isEditor
    ? { reviewStatus: { equals: 'pruefung' } }
    : { and: [{ createdBy: { equals: user.id } }, { reviewStatus: { not_equals: 'freigegeben' } }] }

  const [posts, events] = await Promise.all(
    (['posts', 'events'] as const).map((collection) =>
      payload.find({
        collection,
        where,
        draft: true,
        depth: 0,
        limit: 20,
        sort: '-updatedAt',
        select: { title: true, updatedAt: true, reviewStatus: true },
        user,
        overrideAccess: false,
      }),
    ),
  )

  const rows: Row[] = [
    ...posts.docs.map((d) => ({ ...(d as Omit<Row, 'collection'>), collection: 'posts' as const })),
    ...events.docs.map((d) => ({ ...(d as Omit<Row, 'collection'>), collection: 'events' as const })),
  ].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  const firstName = (user as { name?: string }).name?.split(' ')[0] ?? ''

  return (
    <div className={baseClass}>
      <div className={`${baseClass}__hello`}>
        <h2>Hallo {firstName} 👋</h2>
        <p>
          {isEditor
            ? 'Hier siehst du alle Beiträge und Termine, die auf deine Freigabe warten.'
            : 'Schreib einen Beitrag oder trag einen Termin ein. Wenn du fertig bist, stell den Freigabe-Status auf „Zur Prüfung eingereicht“ – eine Lehrkraft schaut drüber und veröffentlicht ihn.'}
        </p>
        <div className={`${baseClass}__actions`}>
          <Link className={`${baseClass}__btn ${baseClass}__btn--primary`} href="/admin/collections/posts/create">
            + Neuer News-Beitrag
          </Link>
          <Link className={`${baseClass}__btn`} href="/admin/collections/events/create">
            + Neuer Termin
          </Link>
          <a className={`${baseClass}__btn`} href="/" target="_blank" rel="noreferrer">
            Website ansehen ↗
          </a>
        </div>
      </div>

      <div className={`${baseClass}__queue`}>
        <h3>{isEditor ? `Zur Prüfung (${rows.length})` : `Meine offenen Entwürfe (${rows.length})`}</h3>
        {rows.length === 0 ? (
          <p className={`${baseClass}__empty`}>
            {isEditor ? 'Nichts zu tun – alles freigegeben. 🎉' : 'Keine offenen Entwürfe.'}
          </p>
        ) : (
          <ul>
            {rows.map((r) => (
              <li key={`${r.collection}-${r.id}`}>
                <Link href={`/admin/collections/${r.collection}/${r.id}`}>
                  <span className={`${baseClass}__type`}>{r.collection === 'posts' ? 'News' : 'Termin'}</span>
                  <strong>{r.title || 'Ohne Titel'}</strong>
                  <span className={`${baseClass}__status ${baseClass}__status--${r.reviewStatus}`}>
                    {statusLabel[r.reviewStatus ?? 'entwurf']}
                  </span>
                  <time>{fmt(r.updatedAt)}</time>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default BeforeDashboard
