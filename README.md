# Website des Johannes-Kepler-Gymnasiums Chemnitz

Neue Website für [kepler-chemnitz.de](https://www.kepler-chemnitz.de). Lehrkräfte, Schülerinnen,
Schüler und Mitarbeitende können darüber selbst Neuigkeiten und Termine veröffentlichen.

- **Payload CMS 3** (MIT-Lizenz, selbst gehostet) mit deutscher Redaktionsoberfläche unter `/admin`
- **Next.js** als Frontend, in derselben App
- **PostgreSQL** als Datenbank
- Betrieb per **Docker Compose**, inkl. HTTPS (Caddy) und täglichem Backup

## Funktionen

- **Freigabe-Workflow:** Autor/innen (z. B. Schüler-AGs) schreiben Entwürfe und reichen sie ein.
  Die Redaktion (Lehrkräfte) prüft und veröffentlicht. E-Mail-Benachrichtigungen in beide Richtungen.
- **Kepler-News** mit Kategorien, Titelbild, Galerien, Downloads, zeitgesteuertem Veröffentlichen
- **Termine** mit Monatsübersicht und abonnierbarem iCal-Kalender (`/termine.ics`)
- **Seiten-Baukasten** mit Blöcken (Text, Galerie, Downloads, Schnellzugriff, Profilkarten, Formulare …)
  und verschachtelten Adressen wie `/die-schule/hausordnung`
- Live-Vorschau, Versionsverlauf, Suche, SEO-Felder, Sitemap, Weiterleitungen
- **WordPress-Import:** übernimmt alle Seiten, Beiträge, Bilder und Dokumente der alten Seite.
  Alte Adressen leiten weiter.
- Datenschutzfreundlich: keine externen Schriften, kein Tracking, keine Telemetrie, YouTube nur als Link

## Struktur

```
.
├── docker-compose.yml       Produktivbetrieb (App, Datenbank, HTTPS, Backup)
├── docker-compose.dev.yml   nur Datenbank für die Entwicklung
├── .env.example             Konfigurationsvorlage für den Server
├── Caddyfile                HTTPS-Konfiguration
├── docs/
│   ├── ADMIN.md             Betriebshandbuch (Installation, Updates, Backup)
│   └── REDAKTION.md         Anleitung für Lehrkräfte & Schüler
├── design/index.html        ursprünglicher Designentwurf (statisch)
└── web/                     die Anwendung (Payload + Next.js)
    ├── src/collections/     Inhaltstypen: News, Termine, Seiten, Medien, Benutzer
    ├── src/access/roles.ts  Rollen & Rechte
    ├── src/blocks/          Inhaltsblöcke (Konfiguration + Darstellung)
    ├── src/app/(frontend)/  öffentliche Website
    ├── src/migrations/      Datenbank-Migrationen
    └── scripts/             seed.ts (Grundausstattung), import-wp.ts (Datenumzug)
```

## Entwicklung

Voraussetzungen: Node.js 22 oder 24, pnpm, Docker.

```bash
docker compose -f docker-compose.dev.yml up -d   # Postgres auf Port 5433
cd web
cp .env.example .env                             # Werte prüfen
pnpm install
pnpm dev                                         # http://localhost:3000, Admin unter /admin
pnpm seed                                        # Startseite, Menü, Fußzeile anlegen
IMPORT_LIMIT=20 pnpm import:wp                   # Testimport der neuesten 20 Beiträge
```

### Datenmodell ändern

Lokal schreibt Payload Schema-Änderungen direkt in die Datenbank. Für den Server braucht es
eine Migration:

```bash
pnpm payload migrate:create kurze-beschreibung   # erzeugt src/migrations/…
pnpm generate:types                              # TypeScript-Typen aktualisieren
```

Migrationen werden mit eingecheckt. Auf dem Server laufen sie beim Start automatisch.

### Prüfen

```bash
pnpm typecheck && pnpm lint
```

## Betrieb

Siehe **[docs/ADMIN.md](docs/ADMIN.md)**.
