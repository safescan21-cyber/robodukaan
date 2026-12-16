#!/usr/bin/env bash
# Keeps bots from overloading pcbdukaan.com (Admin → Visitors → "Bots & crawlers" shows the effect).
#   BLOCK (403):   bots that bring no customers – Reflectionbot, Bytespider (TikTok), SEO scrapers and
#                  attack scanners. (Unnamed "crawler" bots fall under SLOW below.)
#   SLOW (429):    AI crawlers (GPTBot, Amazonbot, Meta AI, ClaudeBot, PerplexityBot, Common Crawl…) and
#                  other unknown bots: about 1 page every 2 seconds per bot (bursts of 20 allowed). They
#                  still read the whole shop, just not all at once. "429" tells them to come back later.
#   NOT TOUCHED:   Google, Bing and other search engines, Apple, link previews (WhatsApp, Facebook…),
#                  ChatGPT/Perplexity/Claude fetching a page because a person asked about it, real visitors.
# Run by deploy/auto-update.sh as root. Tested with "nginx -t" and undone if it fails; does nothing once
# applied. To change the lists, edit them below and raise VERSION.
# To turn it off: touch /etc/robodukaan/bot-limits-off  (removed again on the next run).
set -uo pipefail
VERSION=1
CONF=/etc/nginx/conf.d/pcbdukaan-botlimits.conf
SITE=/etc/nginx/sites-available/robodukaan
MARK=/etc/robodukaan/bot-limits.version
LOG=/var/log/robodukaan-update.log
log() { echo "$(date '+%F %T') [bot-limits] $*" >> "$LOG"; }
[ "$(id -u)" -eq 0 ] || exit 0
[ -f "$SITE" ] && command -v nginx >/dev/null || exit 0

# OFF since 16 Dec 2026 (owner's choice: all bots welcome). Set to "on" to use the limits below again.
MODE=off

if [ "$MODE" = off ] || [ -f /etc/robodukaan/bot-limits-off ]; then
  # Also lifts the older 403 for SEO bots ($bad_bot, added in the Dec 2026 speed-up), so no bot is blocked.
  if [ -f "$CONF" ] || grep -qE 'pd_block_bot|\$bad_bot' "$SITE"; then
    cp -a "$SITE" "/etc/robodukaan/robodukaan-site.before-unblock"
    [ -f "$CONF" ] && cp -a "$CONF" /etc/robodukaan/pcbdukaan-botlimits.conf.off
    rm -f "$CONF" "$MARK"
    sed -i -E '/pd_block_bot|if \(\$bad_bot\)/d' "$SITE"
    if nginx -t >/dev/null 2>&1; then
      systemctl reload nginx && log "all bot blocks and limits turned off"
    else
      cp -a /etc/robodukaan/robodukaan-site.before-unblock "$SITE"
      [ -f /etc/robodukaan/pcbdukaan-botlimits.conf.off ] && cp -a /etc/robodukaan/pcbdukaan-botlimits.conf.off "$CONF"
      nginx -t >/dev/null 2>&1 && systemctl reload nginx
      log "turning bot limits off failed the nginx test – left as they were"
    fi
  fi
  exit 0
fi
[ "$(cat "$MARK" 2>/dev/null)" = "$VERSION" ] && [ -f "$CONF" ] && grep -q 'pd_block_bot' "$SITE" && exit 0

BK=$(mktemp -d)
cp -a "$SITE" "$BK/site"
[ -f "$CONF" ] && cp -a "$CONF" "$BK/conf"
restore() {
  log "undoing: $*"
  cp -a "$BK/site" "$SITE"
  if [ -f "$BK/conf" ]; then cp -a "$BK/conf" "$CONF"; else rm -f "$CONF"; fi
  nginx -t >/dev/null 2>&1 && systemctl reload nginx
  rm -rf "$BK"
  exit 0
}

cat > "$CONF" <<'NGINX'
# pcbdukaan bot limits – written by deploy/ensure-bot-limits.sh. Only for pcbdukaan.com / www.pcbdukaan.com.

# Bots to turn away completely (403).
map "$host|$http_user_agent" $pd_block_bot {
    default 0;
    "~*^(www\.)?pcbdukaan\.com\|.*(reflectionbot|bytespider|mj12bot|dotbot|blexbot|dataforseo|serpstat|megaindex|barkrowler|seokicks|linkdexbot|zgrab|masscan|nmap|nuclei|sqlmap|censys|petalbot|imagesiftbot|thesis-research-bot|awario|magpie-crawler)" 1;
}

# Bots to slow down: one bucket per bot (all its addresses together). Empty = no limit.
map "$host|$http_user_agent" $pd_slow_bot {
    default "";
    # Never limited: search engines, Apple, link previews, and AI assistants fetching for a person.
    "~*^(www\.)?pcbdukaan\.com\|.*(googlebot|google-inspectiontool|storebot-google|adsbot-google|mediapartners-google|bingbot|bingpreview|msnbot|adidxbot|yandex|baiduspider|duckduck|applebot|slurp|chatgpt-user|perplexity-user|claude-user|whatsapp|facebookexternalhit|telegrambot|twitterbot|linkedinbot|slackbot|discordbot|pcbdukaan-monitor|pcbdukaan-daily-report)" "";
    "~*^(www\.)?pcbdukaan\.com\|.*gptbot"            gptbot;
    "~*^(www\.)?pcbdukaan\.com\|.*oai-searchbot"     oai-searchbot;
    "~*^(www\.)?pcbdukaan\.com\|.*amazonbot"         amazonbot;
    "~*^(www\.)?pcbdukaan\.com\|.*(meta-externalagent|meta-externalfetcher|facebookbot)" meta;
    "~*^(www\.)?pcbdukaan\.com\|.*(claudebot|claude-searchbot|anthropic-ai)" claudebot;
    "~*^(www\.)?pcbdukaan\.com\|.*perplexitybot"     perplexitybot;
    "~*^(www\.)?pcbdukaan\.com\|.*ccbot"             ccbot;
    "~*^(www\.)?pcbdukaan\.com\|.*(cohere|diffbot|youbot|ai2bot|timpibot|mistral|omgili|webzio)" other-ai;
    "~*^(www\.)?pcbdukaan\.com\|.*(semrush|ahrefs)"  seo;
    # Any other bot / script: one shared bucket.
    "~*^(www\.)?pcbdukaan\.com\|.*(bot|crawl|spider|scrapy|python|curl/|wget|go-http|java/|okhttp|axios|node-fetch|headless|httpclient|libwww)" other-bots;
}

limit_req_zone $pd_slow_bot zone=pd_slow_bots:2m rate=30r/m;
limit_req zone=pd_slow_bots burst=20 nodelay;
limit_req_status 429;
limit_req_log_level warn;
NGINX

# The 403 for blocked bots, in every pcbdukaan.com server block (right after its server_name line).
if ! grep -q 'pd_block_bot' "$SITE"; then
  sed -i -E '/^\s*server_name\s[^;]*pcbdukaan\.com[^;]*;/a\    if ($pd_block_bot) { return 403; }' "$SITE"
fi
grep -q 'pd_block_bot' "$SITE" || restore "could not find the server_name line"

nginx -t >/dev/null 2>&1 || restore "nginx test failed"
systemctl reload nginx || restore "nginx reload failed"
sleep 2
# The shop must still answer normally (real browser) and Googlebot must not be limited.
code=$(curl -s -o /dev/null -w '%{http_code}' --resolve pcbdukaan.com:443:127.0.0.1 -A 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0 Safari/537.36' --max-time 20 -k https://pcbdukaan.com/ || true)
gcode=$(curl -s -o /dev/null -w '%{http_code}' --resolve pcbdukaan.com:443:127.0.0.1 -A 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' --max-time 20 -k https://pcbdukaan.com/robots.txt || true)
bcode=$(curl -s -o /dev/null -w '%{http_code}' --resolve pcbdukaan.com:443:127.0.0.1 -A 'Mozilla/5.0 (compatible; Bytespider; spider-feedback@bytedance.com)' --max-time 20 -k https://pcbdukaan.com/robots.txt || true)
case "$code" in 200|301|302|307|308) ;; *) restore "site check failed after the change (HTTP $code)";; esac
[ "$gcode" = 200 ] || restore "Googlebot check failed (HTTP $gcode)"
[ "$bcode" = 403 ] || log "note: test block returned HTTP $bcode (expected 403)"
mkdir -p /etc/robodukaan
echo "$VERSION" > "$MARK"
rm -rf "$BK"
log "bot limits v$VERSION on (site $code, Googlebot $gcode, Bytespider $bcode)"
