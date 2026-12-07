import type { Access, Where } from 'payload'

/**
 * Rollen im JKG-CMS
 *
 * - admin:     Schuladmin. Darf alles, inkl. Benutzerverwaltung und Website-Einstellungen.
 * - redaktion: Lehrkräfte, Schulleitung, Sekretariat. Dürfen alle Inhalte bearbeiten und veröffentlichen.
 * - autor:     Schülerinnen, Schüler, AGs, Mitarbeitende. Schreiben Entwürfe und reichen sie zur Prüfung ein.
 */
export const ROLES = ['admin', 'redaktion', 'autor'] as const
export type Role = (typeof ROLES)[number]

type MaybeUser = { id: number | string; role?: Role | null } | null | undefined

export const hasRole = (user: MaybeUser, ...roles: Role[]): boolean =>
  Boolean(user?.role && roles.includes(user.role))

export const isRedaktionUser = (user: MaybeUser) => hasRole(user, 'admin', 'redaktion')

export const anyone: Access = () => true
export const loggedIn: Access = ({ req: { user } }) => Boolean(user)
export const adminOnly: Access = ({ req: { user } }) => hasRole(user, 'admin')
export const redaktion: Access = ({ req: { user } }) => isRedaktionUser(user)

/** Öffentlich: nur Veröffentlichtes. Eingeloggt: alles. */
export const loggedInOrPublished: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}

/* ------------------------------------------------------------------ */
/* Redaktionelle Inhalte (News, Termine): Autoren schreiben, Redaktion */
/* gibt frei.                                                          */
/* ------------------------------------------------------------------ */

/** Redaktion sieht alles; Autoren sehen Veröffentlichtes + eigene Entwürfe; Gäste nur Veröffentlichtes. */
export const editorialRead: Access = ({ req: { user } }) => {
  if (isRedaktionUser(user)) return true
  if (user) {
    const where: Where = {
      or: [{ _status: { equals: 'published' } }, { createdBy: { equals: user.id } }],
    }
    return where
  }
  return { _status: { equals: 'published' } }
}

/** Autoren dürfen anlegen, aber nicht direkt veröffentlichen. */
export const editorialCreate: Access = ({ req: { user }, data }) => {
  if (!user) return false
  if (isRedaktionUser(user)) return true
  return data?._status !== 'published'
}

/**
 * Autoren dürfen nur eigene Beiträge bearbeiten und nie veröffentlichen.
 * Payload prüft diese Funktion auch mit `data._status = 'published'`, um zu
 * entscheiden, ob der „Veröffentlichen“-Button angezeigt wird.
 */
export const editorialUpdate: Access = ({ req: { user }, data }) => {
  if (!user) return false
  if (isRedaktionUser(user)) return true
  if (data?._status === 'published') return false
  return { createdBy: { equals: user.id } }
}

/** Autoren dürfen eigene, noch nicht veröffentlichte Beiträge löschen. */
export const editorialDelete: Access = ({ req: { user } }) => {
  if (!user) return false
  if (isRedaktionUser(user)) return true
  const where: Where = {
    and: [{ createdBy: { equals: user.id } }, { _status: { not_equals: 'published' } }],
  }
  return where
}

/** Für Medien: Redaktion alles, alle anderen nur eigene Uploads. */
export const redaktionOrOwner: Access = ({ req: { user } }) => {
  if (!user) return false
  if (isRedaktionUser(user)) return true
  return { createdBy: { equals: user.id } }
}
