#!/usr/bin/env bash
# Turns on "Continue with Google" for PCBDukaan logins (self-hosted Supabase on this server).
#   sudo bash /opt/robodukaan/deploy/vps-db/set-google-login.sh          – asks for the Client ID and Secret
#   sudo bash /opt/robodukaan/deploy/vps-db/set-google-login.sh --off    – turns Google login off again
# Get the keys first: Google Cloud Console → APIs & Services → Credentials → Create credentials →
# OAuth client ID → Web application, with
#   Authorised JavaScript origins:  https://pcbdukaan.com
#   Authorised redirect URIs:       https://api.pcbdukaan.com/auth/v1/callback
# The secret is typed here and kept only in the server's private Supabase .env – never in git or chat.
set -euo pipefail
STATE=/etc/robodukaan/selfhost.env
[ -f "$STATE" ] || { echo "Self-hosted Supabase not found ($STATE)."; exit 1; }
SB_DIR=$(grep '^SB_DIR=' "$STATE" | cut -d= -f2-)
cd "$SB_DIR"
API=$(grep '^API_EXTERNAL_URL=' .env | cut -d= -f2- | tr -d '"')
drop() { sed -i '/^GOOGLE_CLIENT_ID=/d;/^GOOGLE_CLIENT_SECRET=/d' .env; }
if [ "${1:-}" = "--off" ]; then
  drop
else
  echo "Redirect URI to paste in Google Cloud Console: ${API}/callback"
  read -rp "Google Client ID: " ID
  read -rsp "Google Client Secret (hidden): " SECRET; echo
  [[ "$ID" =~ ^[0-9]+-[a-z0-9]+\.apps\.googleusercontent\.com$ ]] || { echo "That Client ID doesn't look right (it ends in .apps.googleusercontent.com)."; exit 1; }
  [ ${#SECRET} -ge 20 ] || { echo "That secret looks too short."; exit 1; }
  drop
  printf 'GOOGLE_CLIENT_ID=%s\nGOOGLE_CLIENT_SECRET=%s\n' "$ID" "$SECRET" >> .env
fi
chmod 600 .env
bash "$(cd "$(dirname "$0")" && pwd)/write-override.sh" "$SB_DIR" > /dev/null
docker compose up -d --no-deps --force-recreate auth > /tmp/pcbdukaan-auth-recreate.log 2>&1
sleep 8
if docker inspect supabase-auth --format '{{range .Config.Env}}{{println .}}{{end}}' | grep -q '^GOTRUE_EXTERNAL_GOOGLE_ENABLED=true'; then
  echo "✓ Google login is ON. The 'Continue with Google' button appears on the login page within a minute."
else
  echo "Google login is OFF."
fi
