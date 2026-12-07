import configPromise from '@payload-config'
import { getPayload, type Where } from 'payload'

/** Beginn des heutigen Tages – damit laufende Termine noch angezeigt werden. */
const startOfToday = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

export const getUpcomingEvents = async ({ limit = 5, page = 1 }: { limit?: number; page?: number } = {}) => {
  const payload = await getPayload({ config: configPromise })
  const today = startOfToday()
  const where: Where = {
    or: [{ startDate: { greater_than_equal: today } }, { endDate: { greater_than_equal: today } }],
  }
  return payload.find({
    collection: 'events',
    where,
    sort: 'startDate',
    limit,
    page,
    depth: 0,
    overrideAccess: false,
    select: {
      title: true,
      slug: true,
      startDate: true,
      endDate: true,
      allDay: true,
      location: true,
      highlight: true,
      summary: true,
    },
  })
}

export const getLatestPosts = async ({
  limit = 6,
  page = 1,
  categories,
}: {
  limit?: number
  page?: number
  categories?: (number | string)[]
} = {}) => {
  const payload = await getPayload({ config: configPromise })
  return payload.find({
    collection: 'posts',
    depth: 1,
    limit,
    page,
    sort: '-publishedAt',
    overrideAccess: false,
    ...(categories && categories.length > 0 ? { where: { categories: { in: categories } } } : {}),
    select: {
      title: true,
      slug: true,
      categories: true,
      meta: true,
      excerpt: true,
      heroImage: true,
      publishedAt: true,
    },
  })
}
