# Betriebshandbuch für den Schuladmin

Dieses Handbuch beschreibt, wie die Website des Johannes-Kepler-Gymnasiums betrieben wird:
Installation, Benutzer, Updates, Backups und Fehlersuche. Programmierkenntnisse sind dafür
nicht nötig, Grundkenntnisse in Linux und Docker reichen.

---

## 1. Überblick

Die Website besteht aus vier Docker-Containern, die mit `docker compose` gemeinsam laufen:

| Container | Aufgabe |
|---|---|
| `app` | Website **und** Redaktionsbereich (`/admin`). Payload CMS + Next.js |
| `db` | PostgreSQL-Datenbank mit allen Texten, Seiten, Benutzern |
| `caddy` | HTTPS mit automatischem Let's-Encrypt-Zertifikat |
| `backup` | erstellt jede Nacht ein Datenbank-Backup |

**Alle Daten liegen im Ordner `data/`** neben der `docker-compose.yml`:

```
data/
├── postgres/   Datenbank (nicht von Hand anfassen)
├── media/      hochgeladene Bilder und Dateien
├── backups/    tägliche Datenbank-Backups (*.sql.gz)
└── caddy/      HTTPS-Zertifikate
```

> Wer `data/media/` und `data/backups/` sichert, hat alles, um die Website wiederherzustellen.

Es gibt **keine Lizenzkosten** und keine Abhängigkeit von einem Anbieter: Payload CMS steht unter
MIT-Lizenz, die Website meldet sich nirgendwo „nach Hause“.

---

## 2. Voraussetzungen

- Linux-Server (z. B. Debian/Ubuntu) mit **Docker** und dem **Docker-Compose-Plugin**
- mindestens 2 GB RAM, 2 CPU-Kerne, 30 GB Speicherplatz (Bilder brauchen am meisten)
- Der DNS-Eintrag der Domain (z. B. `www.kepler-chemnitz.de`) zeigt auf den Server
- Ports 80 und 443 sind von außen erreichbar (für HTTPS)

---

## 3. Erstinstallation

```bash
# 1. Projekt auf den Server kopieren (z. B. nach /opt/jkg-website)
cd /opt/jkg-website

# 2. Konfiguration anlegen
cp .env.example .env
nano .env
```

In `.env` mindestens ausfüllen:

- `DOMAIN`: die Adresse der Website
- `POSTGRES_PASSWORD`: ein langes, zufälliges Passwort
- `PAYLOAD_SECRET`, `PREVIEW_SECRET`, `CRON_SECRET`: jeweils mit `openssl rand -hex 32` erzeugen
- `SMTP_…`: Zugangsdaten eines Mail-Postfachs. Empfohlen, sonst gibt es keine
  Benachrichtigungen und kein „Passwort vergessen“.

```bash
# 3. Starten (der erste Start baut das Image und dauert einige Minuten)
docker compose up -d --build

# 4. Prüfen, ob alles läuft
docker compose ps
docker compose logs -f app      # mit Strg+C beenden
```

**5. Ersten Admin anlegen:** `https://<DOMAIN>/admin` aufrufen. Beim allerersten Aufruf fragt
die Website nach einem Konto. Dieses erste Konto ist automatisch **Admin**.

**6. Grundinhalte:** Startseite, Menü und Fußzeile kommen entweder über den Datenumzug (Kapitel 8)
oder werden im Redaktionsbereich angelegt.

---

## 4. Benutzer und Rollen

Benutzer werden unter **Verwaltung → Benutzer** angelegt. Es gibt drei Rollen:

| Rolle | Für wen | Darf |
|---|---|---|
| **Admin** | Schuladmin, Website-Verantwortliche | alles, inkl. Rollen vergeben |
| **Redaktion** | Lehrkräfte, Schulleitung, Sekretariat | alle Inhalte bearbeiten und **veröffentlichen**, Menü/Fußzeile ändern, Konten für Autor/innen anlegen |
| **Autor/in** | Schülerinnen, Schüler, AGs, Mitarbeitende | eigene News und Termine schreiben und **zur Prüfung einreichen**, aber nicht selbst veröffentlichen |

- Konten, die die Redaktion anlegt, sind immer „Autor/in“. Nur Admins können Rollen ändern.
- **Passwort vergessen:** Funktioniert nur mit eingerichtetem SMTP. Sonst kann ein Admin das
  Passwort im Benutzerkonto direkt neu setzen.
- Nach 8 falschen Anmeldeversuchen wird ein Konto für 10 Minuten gesperrt.
- **Abgänger/innen:** Konten von Schüler/innen am Schuljahresende löschen. Ihre Beiträge bleiben
  erhalten, öffentlich steht ohnehin nur die frei formulierte Autorenzeile.

---

## 5. Updates

### Website-Code aktualisieren (neue Funktionen, Fehlerbehebungen)

```bash
cd /opt/jkg-website
git pull                        # oder neue Dateien hineinkopieren
docker compose up -d --build    # baut neu und startet
```

Datenbank-Änderungen (Migrationen) laufen **beim Start automatisch**. Vorher legt man am besten
ein Backup an (Kapitel 6).

### System-Images aktualisieren (Sicherheitsupdates für Datenbank und Caddy)

```bash
docker compose pull
docker compose up -d
```

Empfehlung: einmal im Monat. PostgreSQL-**Hauptversionen** (z. B. 17 → 18) nicht einfach
hochzählen, sie brauchen einen Datenumzug per Backup und Wiederherstellung.

### Payload/Next.js aktualisieren

Das ist eine Entwickleraufgabe (Versionsnummern in `web/package.json`, danach testen).
Die festgelegten Versionen laufen auch ohne Updates stabil weiter. Etwa einmal im Jahr sollte
eine Entwicklerin oder ein Entwickler die Pakete auf aktuelle Sicherheitsstände bringen.

---

## 6. Backup und Wiederherstellung

### Was wird automatisch gesichert?

Der Container `backup` legt **jede Nacht** einen Datenbank-Dump in `data/backups/` ab und
löscht Dumps, die älter als `BACKUP_KEEP_DAYS` (Standard 14) Tage sind.

### Was muss zusätzlich gesichert werden?

Den Ordner **`data/media/`** (Bilder, PDFs) und die Datei **`.env`**. Am besten gehören
`data/backups/`, `data/media/` und `.env` in die normale Server-Sicherung der Schule,
z. B. per `rsync` oder `restic` auf ein NAS.

### Sofort ein Backup erstellen

```bash
docker compose exec db pg_dump -U jkg --no-owner --clean --if-exists jkg | gzip > data/backups/manuell-$(date +%F).sql.gz
```

### Wiederherstellen

```bash
docker compose stop app
gunzip -c data/backups/jkg-2026-12-01_0300.sql.gz | docker compose exec -T db psql -U jkg -d jkg
docker compose start app
```

Bilder wiederherstellen: den gesicherten Ordner nach `data/media/` zurückkopieren.

### Medienordner aufräumen

Dateien in `data/media/`, auf die die Mediathek nicht mehr verweist (z. B. nach dem
Abschaffen einer Bildgröße), löscht `scripts/prune-media.sh`. Erst als Probelauf:

```bash
docker run --rm --network "$(basename "$PWD")_default" -e PGHOST=db -e PGUSER=jkg -e PGDATABASE=jkg \
  -e PGPASSWORD="$(grep ^POSTGRES_PASSWORD= .env | cut -d= -f2-)" -e DRY_RUN=1 \
  -v "$PWD/data/media:/media" -v "$PWD/scripts/prune-media.sh:/prune.sh:ro" \
  postgres:17-alpine sh /prune.sh
```

Passt die Liste, denselben Befehl ohne `-e DRY_RUN=1` ausführen. Das Skript bricht ab,
statt zu löschen, wenn die Datenbank auf keine einzige Datei verweist.

---

## 7. Fehlersuche

| Problem | Was tun |
|---|---|
| Website nicht erreichbar | `docker compose ps`: Laufen alle Container? Sonst `docker compose up -d` |
| Fehlermeldung / weiße Seite | `docker compose logs --tail=200 app` |
| Kein HTTPS-Zertifikat | `docker compose logs caddy`. DNS korrekt? Ports 80/443 offen? |
| Keine E-Mails | SMTP-Werte in `.env` prüfen, danach `docker compose up -d` |
| Festplatte voll | `du -sh data/*`, alte Backups oder ungenutzte Medien löschen, `docker system prune` |
| Neustart | `docker compose restart app` |

### Schon ein Reverse-Proxy vorhanden?

Wenn der Schulträger bereits einen Proxy (nginx, Traefik …) betreibt:

1. In `docker-compose.yml` den Dienst `caddy` entfernen.
2. Beim Dienst `app` `expose` durch `ports: ["127.0.0.1:3000:3000"]` ersetzen.
3. Den vorhandenen Proxy auf `http://<server>:3000` zeigen lassen.

---

### Logo und Favicon

Logo und Favicon stammen von der bisherigen Website und liegen in `web/public/jkg-logo.jpg` und
`web/public/favicon.png` / `favicon.ico`. Zum Austauschen die Dateien ersetzen und neu bauen
(`docker compose up -d --build`). Ein anderes Logo kann die Redaktion auch unter
**Website → Kopfzeile & Menü** hochladen.

---

## 8. Datenumzug von der alten WordPress-Seite

Das Import-Skript übernimmt über die öffentliche WordPress-Schnittstelle:
Kategorien, alle Seiten (gleiche Adressen, gleiche Hierarchie), alle News-Beiträge, Bilder und
verlinkte Dokumente. Wenn sich Adressen ändern, legt es automatisch Weiterleitungen an. Alte Links wie
`/2026/11/29/titel/` leiten weiter auf `/news/titel`.

Am einfachsten läuft der Umzug **auf einem Entwicklungsrechner**. Danach werden Datenbank und
Bilder auf den Server übertragen:

```bash
# auf dem Entwicklungsrechner (siehe README.md → Entwicklung)
cd web
pnpm seed          # Startseite, Menü, Fußzeile
pnpm import:wp     # dauert je nach Bildmenge 30–60 Minuten

# Dump erstellen und mit dem Ordner web/public/media auf den Server kopieren
docker compose -f ../docker-compose.dev.yml exec db pg_dump -U jkg --no-owner --clean --if-exists jkg | gzip > jkg-import.sql.gz
```

Auf dem Server dann wie in Kapitel 6 wiederherstellen und `web/public/media/*` nach `data/media/` kopieren.

**Nach dem Import kontrollieren:** Die Inhalte kommen aus dem alten Seitenbaukasten. Komplexe
Layouts (Spalten, Tabellen, Formulare) sind dabei vereinfacht worden und sollten von der
Redaktion einmal durchgesehen werden. Formulare (Mitgliedsantrag, Schließfach …) müssen
im Bereich **Website → Formulare** neu angelegt werden.
