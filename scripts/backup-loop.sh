#!/bin/sh
# Läuft im Container „backup“: erstellt einmal täglich einen Datenbank-Dump
# und löscht Dumps, die älter als KEEP_DAYS Tage sind.
set -u

while true; do
  file="/backups/jkg-$(date +%Y-%m-%d_%H%M).sql.gz"
  if pg_dump --no-owner --clean --if-exists | gzip > "$file.partial"; then
    mv "$file.partial" "$file"
    echo "Backup erstellt: $file"
  else
    echo "BACKUP FEHLGESCHLAGEN" >&2
  fi
  find /backups -name 'jkg-*.partial' -delete
  find /backups -name 'jkg-*.sql.gz' -mtime +"${KEEP_DAYS:-14}" -delete
  sleep 86400
done
