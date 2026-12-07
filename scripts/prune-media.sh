#!/bin/sh
# Löscht Dateien im Medienordner, auf die die Datenbank nicht (mehr) verweist –
# z. B. Bildvarianten einer abgeschafften Bildgröße. Originale und alle in der
# Mediathek eingetragenen Varianten bleiben unangetastet.
#
# Läuft in einem postgres-Container (psql, find, sort, comm sind dort vorhanden):
#   PGHOST/PGUSER/PGPASSWORD/PGDATABASE  Verbindung zur Datenbank
#   MEDIA_DIR        Medienordner (Standard: /media)
#   DRY_RUN=1        nur anzeigen, nichts löschen
#   MIN_AGE_MINUTES  jüngere Dateien nie löschen (Standard: 60, schützt laufende Uploads)
#
# Beispiel lokal (Entwicklungsdatenbank aus docker-compose.dev.yml):
#   docker run --rm --network host -e PGHOST=127.0.0.1 -e PGPORT=5433 -e PGUSER=jkg \
#     -e PGPASSWORD=jkg -e PGDATABASE=jkg -e DRY_RUN=1 \
#     -v "$PWD/web/public/media:/media" -v "$PWD/scripts/prune-media.sh:/prune.sh:ro" \
#     postgres:17-alpine sh /prune.sh
set -eu

MEDIA_DIR=${MEDIA_DIR:-/media}
MIN_AGE_MINUTES=${MIN_AGE_MINUTES:-60}
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# Alle Dateinamen-Spalten der Mediathek (filename, sizes_<größe>_filename) einsammeln
columns=$(psql -XAtc "select string_agg(format('select %I from media', column_name), ' union ')
  from information_schema.columns
  where table_schema = 'public' and table_name = 'media' and column_name like '%filename'")
if [ -z "$columns" ]; then
  echo "Keine Mediathek-Tabelle gefunden – Abbruch, es wird nichts gelöscht." >&2
  exit 1
fi
psql -XAtc "select f from ($columns) as t(f) where f is not null and f <> ''" > "$tmp/raw"
sort -u "$tmp/raw" > "$tmp/referenced"

if [ ! -s "$tmp/referenced" ]; then
  echo "Die Datenbank verweist auf keine einzige Datei – Abbruch, es wird nichts gelöscht." >&2
  exit 1
fi

cd "$MEDIA_DIR"
find . -maxdepth 1 -type f -mmin +"$MIN_AGE_MINUTES" | sed 's|^\./||' | sort > "$tmp/present"
comm -23 "$tmp/present" "$tmp/referenced" > "$tmp/orphans"

count=$(wc -l < "$tmp/orphans" | tr -d ' ')
bytes=0
while IFS= read -r f; do
  size=$(stat -c %s "./$f")
  bytes=$((bytes + size))
  if [ "${DRY_RUN:-0}" != 1 ]; then rm -f -- "$f"; fi
done < "$tmp/orphans"

mb=$((bytes / 1048576))
if [ "${DRY_RUN:-0}" = 1 ]; then
  echo "Probelauf: $count verwaiste Dateien ($mb MB) würden gelöscht."
  cat "$tmp/orphans"
else
  echo "Gelöscht: $count verwaiste Dateien ($mb MB)."
fi
