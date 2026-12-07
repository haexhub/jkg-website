/**
 * Grundausstattung der Website: Startseite, Menü, Fußzeile.
 * Kann gefahrlos mehrfach ausgeführt werden – vorhandene Inhalte werden aktualisiert, nicht dupliziert.
 *
 *   pnpm seed
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPayload } from 'payload'

import config from '../src/payload.config'
import { h, p, root } from './lib/lexical'

const payload = await getPayload({ config })
const ctx = { disableRevalidate: true, disableNotifications: true }

const url = (label: string, href: string, newTab = false) => ({
  link: { type: 'custom' as const, url: href, label, newTab },
})

const PLAN_S = 'https://plan.kepler-chemnitz.de/stuplanindiware/VplanonlineS/home.html'
const PLAN_L = 'https://plan.kepler-chemnitz.de/stuplanindiware/VplanonlineL/home.html'

/* ---------------------------------------------------------------- Menü */
await payload.updateGlobal({
  slug: 'header',
  context: ctx,
  data: {
    topLinks: [
      url('Login Schüler', PLAN_S, true),
      url('Login Lehrer', PLAN_L, true),
      url('Speiseplan', '/aktuelles/speiseplan'),
      url('Newsletter', '/newsletter'),
      url('Kepler-App', '/die-kepler-app'),
    ],
    navItems: [
      {
        ...url('Aktuelles', '/news'),
        children: [url('Kepler-News', '/news'), url('Termine', '/termine'), url('Speiseplan', '/aktuelles/speiseplan')],
      },
      {
        ...url('Unsere Schule', '/die-schule'),
        children: [
          url('Das sind wir', '/die-schule/dassindwir'),
          url('Bildungsgänge', '/die-schule/bildungsgaenge'),
          url('Fachbereiche', '/die-schule/fachbreiche'),
          url('Begabungsförderung', '/die-schule/schulprogramm'),
          url('MINT-EC', '/mint-ec'),
          url('Historie und Schulgebäude', '/die-schule/historie-und-schulgebaeude'),
          url('Hausordnung', '/die-schule/hausordnung'),
          url('Kepleraner werden?', '/die-schule/kepleraner-werden'),
        ],
      },
      {
        ...url('Schulleben', '/schulleben'),
        children: [
          url('Ganztagesangebote', '/schulleben/ganztagesangebote'),
          url('Fachteam Soziale Arbeit', '/schulleben/schulsozialarbeit'),
          url('Veranstaltungen', '/schulleben/veranstaltungen'),
          url('Reisen und Exkursionen', '/schulleben/reisen-und-exkursionen'),
          url('Projekt Klimaschule', '/die-schule/projekt-klimaschule'),
          url('Pausenversorgung', '/schulleben/pausenversorgung'),
        ],
      },
      {
        ...url('Förderverein', '/foerderverein'),
        children: [
          url('Vorstand & Kontakt', '/foerderverein/vorstand'),
          url('Aktivitäten und Projekte', '/foerderverein/projekte'),
          url('Spenden und Sponsoring', '/foerderverein/sponsoring'),
          url('Mitglied werden', '/foerderverein/mitgliedsantrag-online'),
          url('Schließfach bestellen', '/foerderverein/schliessfach-online-bestellen'),
        ],
      },
      {
        ...url('Kontakt', '/ansprechpartner'),
        children: [
          url('Schulleitung', '/ansprechpartner/schulleitung'),
          url('Sekretariat', '/ansprechpartner/sekretariat'),
          url('Fachleitung', '/ansprechpartner/fachbereichsleitung'),
          url('Schülerrat', '/ansprechpartner/schuelerrat-ansprechpartner'),
          url('Elternrat', '/ansprechpartner/elternrat-ansprechpartner'),
          url('Anfahrt', '/anfahrt'),
        ],
      },
    ],
    cta: { enabled: true, ...url('Vertretungsplan', PLAN_S, true) },
  },
})
payload.logger.info('✓ Menü')

/* ------------------------------------------------------------ Fußzeile */
await payload.updateGlobal({
  slug: 'footer',
  context: ctx,
  data: {
    address: 'Humboldtplatz 1\n09130 Chemnitz',
    phone: '0371 3989280-0',
    email: 'info@kepler-chemnitz.de',
    columns: [
      {
        title: 'Schule',
        links: [
          url('Das sind wir', '/die-schule/dassindwir'),
          url('Bildungsgänge', '/die-schule/bildungsgaenge'),
          url('Fachbereiche', '/die-schule/fachbreiche'),
          url('Historie & Gebäude', '/die-schule/historie-und-schulgebaeude'),
          url('Hausordnung', '/die-schule/hausordnung'),
        ],
      },
      {
        title: 'Schulleben',
        links: [
          url('Ganztagsangebote', '/schulleben/ganztagesangebote'),
          url('Schulsozialarbeit', '/schulleben/schulsozialarbeit'),
          url('Reisen & Exkursionen', '/schulleben/reisen-und-exkursionen'),
          url('Pausenversorgung', '/schulleben/pausenversorgung'),
          url('Förderverein', '/foerderverein'),
        ],
      },
      {
        title: 'Service',
        links: [
          url('Ansprechpartner', '/ansprechpartner'),
          url('Termine', '/termine'),
          url('Links & Downloads', '/links-und-downloads'),
          url('Anfahrt', '/anfahrt'),
          url('Newsletter', '/newsletter'),
        ],
      },
    ],
    navItems: [
      url('Kontakt', '/kontakt'),
      url('Impressum', '/impressum'),
      url('Datenschutz', '/materialis/datenschutzerklaerung'),
    ],
  },
})
payload.logger.info('✓ Fußzeile')

/* ----------------------------------------------------------- Startseite */
// Foto der Schule (einmalig hochladen, danach wiederverwenden)
const photoFile = 'schule-luftbild.jpg'
const existingPhoto = await payload.find({
  collection: 'media',
  where: { filename: { equals: photoFile } },
  limit: 1,
  depth: 0,
})
const schoolPhoto =
  existingPhoto.docs[0] ??
  (await payload.create({
    collection: 'media',
    data: { alt: 'Luftaufnahme des Johannes-Kepler-Gymnasiums mit Schulgebäude und Sportplätzen' },
    filePath: path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'assets', photoFile),
    context: ctx,
  }))

const homeData = {
  title: 'Startseite',
  slug: 'home',
  _status: 'published' as const,
  hero: {
    type: 'home' as const,
    eyebrow: 'MINT-EC-Schule · Kompetenzzentrum Begabtenförderung',
    richText: root(
      h('h1', 'Neugier wecken. **Begabung** fördern.'),
      p(
        'Eine Schule mit Herz und Verstand für Schüler mit Verstand und Herz: Am JKG stehen unsere Schülerinnen und Schüler im Mittelpunkt – mit mathematisch-naturwissenschaftlichem Profil, Raum für Talente und Verantwortung füreinander.',
      ),
    ),
    links: [
      { link: { type: 'custom' as const, url: '/die-schule/kepleraner-werden', label: 'Kepleraner werden', appearance: 'default' as const } },
      { link: { type: 'custom' as const, url: '/news', label: 'Was gerade los ist', appearance: 'outline' as const } },
    ],
    media: schoolPhoto.id,
  },
  layout: [
    {
      blockType: 'quickLinks' as const,
      overlapHero: true,
      items: [
        { title: 'Vertretungsplan', text: 'Heute & morgen', icon: 'calendar' as const, link: { type: 'custom' as const, url: PLAN_S, newTab: true } },
        { title: 'Speiseplan', text: 'Diese Woche', icon: 'utensils' as const, link: { type: 'custom' as const, url: '/aktuelles/speiseplan' } },
        { title: 'Termine', text: 'Konzerte, Elternabende', icon: 'clock' as const, link: { type: 'custom' as const, url: '/termine' } },
        { title: 'Sekretariat', text: '0371 3989280-0', icon: 'mail' as const, link: { type: 'custom' as const, url: '/ansprechpartner/sekretariat' } },
      ],
    },
    {
      blockType: 'newsEvents' as const,
      kicker: 'Kepler-News',
      heading: 'Aus dem Schulleben',
      postsLimit: 5,
      showEvents: true,
      eventsLimit: 5,
    },
    {
      blockType: 'kepler' as const,
      kicker: 'Unser Namensgeber',
      quote: 'Das Beste findet sich dort, wo sich Fleiß mit Begabung verbindet.',
      quoteAuthor: 'Johannes Kepler (1571–1630)',
      text: 'Kepler entdeckte, dass die Planeten auf Ellipsen um die Sonne laufen – nahe der Sonne schneller, weiter draußen langsamer, und je größer die Bahn, desto länger dauert ein Umlauf. Die Animation zeigt unser Sonnensystem auf seinen echten Bahnen, ausgehend von der heutigen Stellung der Planeten.',
    },
    {
      blockType: 'featureCards' as const,
      kicker: 'Unsere Schule',
      heading: 'Wofür das JKG steht',
      dark: false,
      cards: [
        { highlight: 'MINT', title: 'MINT-EC-Schule', text: 'Mathematik, Informatik, Naturwissenschaften und Technik als Profil – mit Camps, Wettbewerben und Forschung.', enableLink: true, link: { type: 'custom' as const, url: '/mint-ec' } },
        { highlight: '5–12', title: 'Begabtenförderung', text: 'Kompetenzzentrum für Begabungs- und Begabtenförderung mit eigenem Bildungsgang.', enableLink: true, link: { type: 'custom' as const, url: '/die-schule/begabtenfoerderung' } },
        { highlight: 'LemaS', title: 'Leistung macht Schule', text: 'Teil der Bund-Länder-Initiative zur Förderung leistungsstarker Kinder und Jugendlicher.', enableLink: true, link: { type: 'custom' as const, url: '/lemas-leistung-macht-schule' } },
        { highlight: 'Klima', title: 'Klimaschule', text: 'Nachhaltigkeit im Schulalltag: Projekte, AGs und Verantwortung für unsere Umwelt.', enableLink: true, link: { type: 'custom' as const, url: '/die-schule/projekt-klimaschule' } },
      ],
      badges: [
        { label: 'MINT-EC' },
        { label: 'Schule ohne Rassismus – Schule mit Courage' },
        { label: 'Jugend forscht' },
        { label: 'Sächsische PhysikOlympiade' },
        { label: 'Mathematik-Olympiade' },
        { label: 'LemaS' },
        { label: 'Kommunale Suchtprävention' },
      ],
    },
    {
      blockType: 'cta' as const,
      richText: root(
        h('h2', 'Kepleraner werden?'),
        p('Alles zur Anmeldung für Klasse 5 und den Begabtenzweig, zum Tag der offenen Tür und zu Ansprechpersonen.'),
      ),
      links: [
        { link: { type: 'custom' as const, url: '/die-schule/kepleraner-werden', label: 'Zur Anmeldung', appearance: 'default' as const } },
        { link: { type: 'custom' as const, url: '/schulleben/veranstaltungen/tag-der-offenen-tuer-2021-eine-online-praemiere/tag-der-offenen-tuer', label: 'Tag der offenen Tür', appearance: 'outline' as const } },
      ],
    },
  ],
}

const existingHome = await payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, limit: 1, depth: 0 })
if (existingHome.docs[0]) {
  await payload.update({ collection: 'pages', id: existingHome.docs[0].id, data: homeData as never, context: ctx })
} else {
  await payload.create({ collection: 'pages', data: homeData as never, context: ctx })
}
payload.logger.info('✓ Startseite')

process.exit(0)
