#!/usr/bin/env bash
# Keeps the free DB-IP "IP to City Lite" database on this server (country / state / city for
# Admin → Visitors). Licence: CC BY 4.0, https://db-ip.com – credited on the admin page.
# Downloads it once, then again when the copy is over 35 days old (DB-IP publishes a new one monthly).
# Run by auto-update.sh as root; a quick check when nothing is due. The website reads the new file by itself.
set -uo pipefail
DIR=/var/lib/robodukaan/geoip
DB="$DIR/dbip-city-lite.mmdb"
LOG=/var/log/robodukaan-update.log
log() { echo "$(date '+%F %T') [geoip] $*" >> "$LOG"; }

if [ -f "$DB" ] && [ -z "$(find "$DB" -mtime +35 2>/dev/null)" ]; then exit 0; fi
# Not more than one try every 6 hours when downloads fail.
if [ -f "$DIR/.tried" ] && [ -z "$(find "$DIR/.tried" -mmin +360 2>/dev/null)" ]; then exit 0; fi
install -d -m 755 "$DIR"
touch "$DIR/.tried"
free_mb=$(df -Pm "$DIR" | awk 'NR==2 {print $4}')
[ "${free_mb:-0}" -gt 1500 ] || { log "not enough disk space"; exit 0; }

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
for m in "$(date +%Y-%m)" "$(date -d "$(date +%Y-%m-01) -1 day" +%Y-%m)"; do
  url="https://download.db-ip.com/free/dbip-city-lite-$m.mmdb.gz"
  if timeout 600 curl -fsSL --retry 2 -o "$tmp/db.gz" "$url" && gunzip -t "$tmp/db.gz" 2>/dev/null; then
    gunzip -c "$tmp/db.gz" > "$tmp/db.mmdb" || continue
    # A real database is tens of MB; refuse anything odd.
    size=$(stat -c %s "$tmp/db.mmdb")
    [ "$size" -gt 20000000 ] || { log "download $m too small ($size bytes)"; continue; }
    chmod 644 "$tmp/db.mmdb"
    mv -f "$tmp/db.mmdb" "$DB"
    rm -f "$DIR/.tried"
    log "city database $m installed ($((size / 1048576)) MB)"
    exit 0
  fi
done
log "could not download the city database (will try again later)"
