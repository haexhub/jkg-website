import type { NextConfig } from 'next'

/**
 * Weiterleitungen von Adressen der alten WordPress-Seite, damit Lesezeichen
 * und Google-Treffer weiter funktionieren. Einzelne geänderte Adressen werden
 * zusätzlich im CMS unter „Website → Weiterleitungen“ gepflegt.
 */
export const redirects: NextConfig['redirects'] = async () => {
  return [
    // Beiträge: /2026/11/29/titel/ → /news/titel
    {
      source: '/:year(\\d{4})/:month(\\d{2})/:day(\\d{2})/:slug',
      destination: '/news/:slug',
      permanent: true,
    },
    { source: '/blog', destination: '/news', permanent: true },
    { source: '/blog/page/:n', destination: '/news/page/:n', permanent: true },
    { source: '/category/:slug*', destination: '/news', permanent: false },
    { source: '/events', destination: '/termine', permanent: true },
    { source: '/events/:path*', destination: '/termine', permanent: true },
    { source: '/wp-admin/:path*', destination: '/admin', permanent: false },
    { source: '/wp-login.php', destination: '/admin', permanent: false },
  ]
}
