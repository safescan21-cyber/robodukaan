#!/usr/bin/env bash
# Runs every few minutes (systemd timer): if GitHub has new commits, rebuild and
# restart the store. If the new version fails to build, roll back to the last
# working version so the site stays up.
set -uo pipefail
APP_DIR="${APP_DIR:-/opt/robodukaan}"
APP_USER="robodukaan"
LOG=/var/log/robodukaan-update.log
exec 9>/run/robodukaan-update.lock
flock -n 9 || exit 0                      # an update is already running

as_app() { sudo -u "$APP_USER" -H env PATH=/usr/local/bin:/usr/bin:/bin bash -c "cd '$APP_DIR' && $1"; }
log() { echo "$(date '+%F %T') $*" >> "$LOG"; }

# One-time extras (the AI chat model) run as their own background job so a long
# download never holds up website updates.
start_chat_setup() {
  [ -f "$APP_DIR/deploy/ensure-chat.sh" ] || return 0
  [ -f /etc/robodukaan/chat-ready ] && systemctl is-active --quiet ollama && return 0
  systemctl is-active --quiet robodukaan-chat-setup && return 0
  systemd-run --unit=robodukaan-chat-setup --collect --quiet /bin/bash "$APP_DIR/deploy/ensure-chat.sh" \
    || log "Could not start AI chat setup"
}

# The daily report timer (sales + SEO email at 8 AM); quick and does nothing if already installed.
ensure_report() {
  [ -f "$APP_DIR/deploy/ensure-report.sh" ] || return 0
  APP_DIR="$APP_DIR" bash "$APP_DIR/deploy/ensure-report.sh" || log "Could not install the daily report timer"
}

# Admin panel → "Server move": a folder the website can write the move details into; this root job
# picks them up and starts deploy/vps-db/auto-move.sh (the details file is deleted right away).
db_move_pickup() {
  install -d -m 700 -o "$APP_USER" -g "$APP_USER" /var/lib/robodukaan-move
  [ -f /var/lib/robodukaan-move/request.json ] && [ -f "$APP_DIR/deploy/vps-db/auto-move.sh" ] || return 0
  APP_DIR="$APP_DIR" bash "$APP_DIR/deploy/vps-db/auto-move.sh" --pickup >/dev/null 2>&1 || log "Server move pickup failed"
}
db_move_pickup

# Admin panel settings saved by the website (e.g. Admin → WhatsApp): a private folder only the app can read.
install -d -m 700 -o "$APP_USER" -g "$APP_USER" /var/lib/robodukaan-settings

# Site monitor: checks pages, APIs, database and server every 5 minutes, emails the admin on problems.
[ -f "$APP_DIR/deploy/ensure-monitor.sh" ] && APP_DIR="$APP_DIR" bash "$APP_DIR/deploy/ensure-monitor.sh" || true

# Self-hosted login service: keep sending PCBDukaan code emails (repairs its settings if they're missing).
[ -f "$APP_DIR/deploy/vps-db/ensure-auth-email.sh" ] && bash "$APP_DIR/deploy/vps-db/ensure-auth-email.sh" || true

# New database updates for the database on this server (after the move from Supabase cloud).
[ -f "$APP_DIR/deploy/ensure-db-migrations.sh" ] && APP_DIR="$APP_DIR" bash "$APP_DIR/deploy/ensure-db-migrations.sh" || true

# Speed settings in nginx for thousands of visitors (cache for pages, images and build files); tested and
# undone automatically if anything fails; does nothing once applied.
[ -f "$APP_DIR/deploy/ensure-performance.sh" ] && bash "$APP_DIR/deploy/ensure-performance.sh" || true

# CPU priorities: the shop first, AI chat / updates / reports after it (a small 2-core server).
[ -f "$APP_DIR/deploy/ensure-priority.sh" ] && bash "$APP_DIR/deploy/ensure-priority.sh" || true

# SSL certificates renew by themselves (timer + nginx reload + weekly test renewal), for every site here.
[ -f "$APP_DIR/deploy/ensure-ssl-renew.sh" ] && bash "$APP_DIR/deploy/ensure-ssl-renew.sh" || true

# Free city database for visitor locations (Admin → Visitors); monthly refresh, quick check otherwise.
[ -f "$APP_DIR/deploy/ensure-geoip.sh" ] && timeout 900 bash "$APP_DIR/deploy/ensure-geoip.sh" || true

# Keep bots from overloading the shop: block useless ones, slow AI crawlers (search engines untouched).
[ -f "$APP_DIR/deploy/ensure-bot-limits.sh" ] && timeout 120 bash "$APP_DIR/deploy/ensure-bot-limits.sh" || true

# Bots & crawlers (Admin → Visitors): nginx logs bot requests, this adds them up every 5 minutes.
[ -f "$APP_DIR/deploy/bot-log.sh" ] && timeout 120 bash "$APP_DIR/deploy/bot-log.sh" || true

# Extra domains (e.g. pcbdukaan.in) → 301 redirect to pcbdukaan.com once their DNS points here.
[ -f "$APP_DIR/deploy/ensure-domain-redirects.sh" ] && bash "$APP_DIR/deploy/ensure-domain-redirects.sh" || true

as_app "git fetch -q origin main" || { log "git fetch failed"; exit 1; }
current=$(as_app "git rev-parse HEAD")
latest=$(as_app "git rev-parse origin/main")
# First time only: send every page to IndexNow once (later updates send just the new pages).
[ -f /var/lib/robodukaan-settings/indexnow-sent.txt ] || { [ -f "$APP_DIR/deploy/indexnow-new-pages.mjs" ] && (as_app "node deploy/indexnow-new-pages.mjs" >> "$LOG" 2>&1 &); }
[ "$current" = "$latest" ] && { start_chat_setup; ensure_report; exit 0; }

FAILED_FILE=/var/lib/robodukaan-settings/failed-build
[ "$(cat "$FAILED_FILE" 2>/dev/null)" = "$latest" ] && { start_chat_setup; ensure_report; exit 0; }   # this version already failed to build
log "Updating ${current:0:7} -> ${latest:0:7}"
# Build in a separate folder so the live website keeps running at full speed during the 10–40 minute build
# (building in place replaced node_modules and .next under the running site: APIs and sitemap timed out).
# Only when the new version has built is it moved in – a swap of a few seconds – and the site restarted.
BUILD_DIR="${BUILD_DIR:-${APP_DIR}-build}"
build() {
  install -d -o "$APP_USER" -g "$APP_USER" "$BUILD_DIR"
  as_app "cd '$BUILD_DIR' && { [ -d .git ] || git init -q; } && git fetch -q '$APP_DIR' '$1' && git reset -q --hard FETCH_HEAD && git clean -qfd -e node_modules -e .next" || return 1
  install -m 600 -o "$APP_USER" -g "$APP_USER" "$APP_DIR/.env.local" "$BUILD_DIR/.env.local" 2>/dev/null || true
  as_app "cd '$BUILD_DIR' && timeout 20m nice -n 15 ionice -c3 npm ci --no-audit --no-fund >/dev/null 2>&1 && NEXT_TELEMETRY_DISABLED=1 timeout 75m nice -n 15 ionice -c3 npm run build >/dev/null 2>&1"   # a stuck install/build is stopped, never hangs forever
}
swap_in() {   # move the built version into the live folder, keep the old one in the build folder for next time
  as_app "git reset -q --hard $1" || return 1
  for d in node_modules .next; do
    rm -rf "$APP_DIR/$d.old"
    [ -e "$APP_DIR/$d" ] && mv "$APP_DIR/$d" "$APP_DIR/$d.old"
    mv "$BUILD_DIR/$d" "$APP_DIR/$d"
  done
  for d in node_modules .next; do rm -rf "$BUILD_DIR/$d"; mv "$APP_DIR/$d.old" "$BUILD_DIR/$d" 2>/dev/null || true; done
}

if build "$latest" && swap_in "$latest"; then
  # Database updates that come with this version, before the new website starts.
  [ -f "$APP_DIR/deploy/ensure-db-migrations.sh" ] && APP_DIR="$APP_DIR" bash "$APP_DIR/deploy/ensure-db-migrations.sh" || true
  systemctl restart robodukaan
  rm -f "$FAILED_FILE"
  log "Updated to ${latest:0:7} and restarted"
  # nginx keeps copies of pages for fast answers (deploy/ensure-performance.sh). After an update those copies
  # still show the old version – new footer, policy pages, feed – sometimes for days. Once the new website
  # answers, remove the copies so visitors and Google see this update at once; nginx refills them on the next visit.
  if [ -d /var/cache/nginx/pcbdukaan ]; then
    for _ in $(seq 1 30); do
      [ "$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 --resolve pcbdukaan.com:443:127.0.0.1 'https://pcbdukaan.com/api/search?q=relay' || true)" = 200 ] && break
      sleep 5
    done
    find /var/cache/nginx/pcbdukaan -type f -delete 2>/dev/null || true
    log "Cleared nginx page copies after the update"
  fi
  # Tell Bing & other IndexNow search engines about the new pages (in the background, never blocks).
  [ -f "$APP_DIR/deploy/indexnow-new-pages.mjs" ] && (as_app "node deploy/indexnow-new-pages.mjs" >> "$LOG" 2>&1 &) || true
else
  # The live site was never touched, so it is still the last working version – nothing to roll back.
  log "Build of ${latest:0:7} FAILED – the site stays on ${current:0:7}; will try again when a newer version arrives"
  as_app "git reset -q --hard $current" || true
  echo "$latest" > "$FAILED_FILE"
fi
start_chat_setup
ensure_report
