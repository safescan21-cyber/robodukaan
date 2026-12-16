#!/usr/bin/env bash
# Bots and crawlers on pcbdukaan.com, for Admin → Visitors → "Bots & crawlers".
# Bots (Google, Bing, AI bots, SEO tools, link previews, scripts) usually don't run the website's code,
# so the visitor tracker never sees them. nginx writes only their requests to a small log of its own
# (time, site, status, page, bot name – no IP addresses); every 5 minutes this script (run by
# auto-update.sh as root) adds them up per day and bot into the database table bot_hits (update 037)
# and empties the log.
#   1. Installs /etc/nginx/conf.d/pcbdukaan-botlog.conf once (tested with nginx -t, removed if it fails).
#   2. Imports and clears the log.
set -uo pipefail
CONF=/etc/nginx/conf.d/pcbdukaan-botlog.conf
LOGDIR=/var/log/nginx-pcbdukaan
BOTLOG=$LOGDIR/bots.log
VERSION=1
LOG=/var/log/robodukaan-update.log
log() { echo "$(date '+%F %T') [bots] $*" >> "$LOG"; }
[ "$(id -u)" -eq 0 ] || exit 0
command -v nginx >/dev/null || exit 0

# ── 1. nginx: log bot requests to their own file ─────────────────────────────────────────────────────
if ! grep -q "pcbdukaan-botlog v$VERSION" "$CONF" 2>/dev/null; then
  install -d -m 755 "$LOGDIR"
  cat > "$CONF" <<NGINX
# pcbdukaan-botlog v$VERSION – written by deploy/bot-log.sh. Requests from bots/crawlers only, no IPs.
map \$http_user_agent \$pd_is_bot {
    default 0;
    "" 1;
    "~*(bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|curl/|wget|python|go-http|java/|okhttp|axios|node-fetch|undici|headless|scrapy|httpclient|libwww|ahrefs|semrush|bytespider|gptbot|claude|perplexity|chatgpt|anthropic|ccbot|amazonbot|applebot|petalbot|dataforseo|uptime|pingdom|monitor|lighthouse|feedfetcher|google-|bingpreview|meta-external|daily-report|zgrab|masscan|nmap|nuclei|sqlmap|censys|expanse)" 1;
}
log_format pd_bots escape=json '\$time_iso8601\t\$host\t\$status\t\$request_uri\t\$http_user_agent';
access_log $BOTLOG pd_bots if=\$pd_is_bot;
NGINX
  if nginx -t >/dev/null 2>&1; then
    systemctl reload nginx && log "bot log turned on"
  else
    rm -f "$CONF"
    nginx -t >/dev/null 2>&1 && systemctl reload nginx
    log "bot log: nginx test failed – removed again"
    exit 0
  fi
fi

# ── 2. Import into the database ──────────────────────────────────────────────────────────────────────
[ -s "$BOTLOG" ] || exit 0
STATE=/etc/robodukaan/selfhost.env
[ -f "$STATE" ] || exit 0
SB_DIR=$(grep '^SB_DIR=' "$STATE" | cut -d= -f2-)
[ -n "$SB_DIR" ] && [ -d "$SB_DIR" ] || exit 0
cd "$SB_DIR" || exit 0
docker compose exec -T db psql -X -At -U postgres -d postgres -c "select to_regclass('public.bot_hits') is not null" 2>/dev/null | grep -q t || exit 0

work=$(mktemp)
trap 'rm -f "$work" "$work.sql"' EXIT
# Take the lines and empty the file (nginx keeps appending to it). Very large files: last 200k lines only.
tail -n 200000 "$BOTLOG" > "$work"; : > "$BOTLOG"

awk -F'\t' '
function name(ua,   l, m) {
  l = tolower(ua)
  if (ua == "" || ua == "-") return "No user-agent|Script / tool"
  # Search engines
  if (l ~ /googlebot-image/) return "Googlebot-Image|Search engine"
  if (l ~ /googlebot|google-inspectiontool|storebot-google|adsbot-google|mediapartners-google|google-safety|googleother|apis-google/) return "Googlebot|Search engine"
  if (l ~ /bingbot|bingpreview|msnbot|adidxbot/) return "Bingbot|Search engine"
  if (l ~ /yandex/) return "YandexBot|Search engine"
  if (l ~ /baiduspider/) return "Baidu|Search engine"
  if (l ~ /duckduck/) return "DuckDuckBot|Search engine"
  if (l ~ /applebot/) return "Applebot|Search engine"
  if (l ~ /yahoo|slurp/) return "Yahoo|Search engine"
  if (l ~ /seznambot/) return "SeznamBot|Search engine"
  if (l ~ /mojeek|qwantify|coccoc/) return "Other search engine|Search engine"
  # AI assistants and AI crawlers
  if (l ~ /gptbot/) return "GPTBot (OpenAI)|AI bot"
  if (l ~ /chatgpt-user|oai-searchbot/) return "ChatGPT|AI bot"
  if (l ~ /claudebot|claude-user|claude-searchbot|anthropic/) return "Claude (Anthropic)|AI bot"
  if (l ~ /perplexity/) return "Perplexity|AI bot"
  if (l ~ /google-extended|gemini/) return "Google AI|AI bot"
  if (l ~ /bytespider/) return "Bytespider (TikTok)|AI bot"
  if (l ~ /ccbot/) return "Common Crawl|AI bot"
  if (l ~ /amazonbot/) return "Amazonbot|AI bot"
  if (l ~ /meta-external|facebookbot/) return "Meta AI|AI bot"
  if (l ~ /cohere|diffbot|youbot|ai2bot|timpibot|mistral/) return "Other AI bot|AI bot"
  # SEO tools
  if (l ~ /ahrefs/) return "AhrefsBot|SEO tool"
  if (l ~ /semrush/) return "SemrushBot|SEO tool"
  if (l ~ /mj12bot/) return "MJ12bot (Majestic)|SEO tool"
  if (l ~ /dotbot/) return "DotBot (Moz)|SEO tool"
  if (l ~ /petalbot/) return "PetalBot (Huawei)|SEO tool"
  if (l ~ /blexbot|dataforseo|serpstat|megaindex|screaming frog|seokicks|barkrowler|linkdex/) return "Other SEO tool|SEO tool"
  # Link previews (someone shared a link)
  if (l ~ /whatsapp/) return "WhatsApp link preview|Link preview"
  if (l ~ /facebookexternalhit|facebookcatalog/) return "Facebook link preview|Link preview"
  if (l ~ /telegrambot/) return "Telegram link preview|Link preview"
  if (l ~ /twitterbot/) return "X (Twitter) link preview|Link preview"
  if (l ~ /linkedinbot/) return "LinkedIn link preview|Link preview"
  if (l ~ /slackbot|discordbot|skypeuripreview|pinterest/) return "Other link preview|Link preview"
  # Monitoring (incl. this shop'"'"'s own checks)
  if (l ~ /pcbdukaan-monitor|pcbdukaan-daily-report/) return "PCBDukaan own checks|Monitoring"
  if (l ~ /uptime|pingdom|statuscake|monitor|lighthouse|pagespeed|gtmetrix/) return "Uptime / speed check|Monitoring"
  # Security scanners
  if (l ~ /zgrab|masscan|nmap|nuclei|sqlmap|censys|expanse|internet-measurement|scanner/) return "Security scanner|Scanner"
  # Scripts and tools
  if (l ~ /headless/) return "Headless browser|Script / tool"
  if (l ~ /curl\//) return "curl|Script / tool"
  if (l ~ /wget/) return "Wget|Script / tool"
  if (l ~ /python/) return "Python script|Script / tool"
  if (l ~ /go-http/) return "Go program|Script / tool"
  if (l ~ /node-fetch|axios|undici/) return "Node.js script|Script / tool"
  if (l ~ /java\/|okhttp|httpclient|libwww|scrapy/) return "Other script|Script / tool"
  # Anything else that calls itself a bot: use its own name ("SomethingBot/1.0" → "SomethingBot")
  if (match(ua, /[A-Za-z0-9_.-]*([Bb]ot|[Cc]rawler|[Ss]pider)[A-Za-z0-9_-]*/)) { m = substr(ua, RSTART, RLENGTH); return substr(m, 1, 40) "|Other bot" }
  return "Other bot|Other bot"
}
function esc(s) { gsub(/\x27/, "\x27\x27", s); return s }
$2 ~ /^(www\.)?pcbdukaan\.com$/ && NF >= 5 {
  # Per minute here; the database turns it into an India-time day (the server clock may be UTC).
  t = $1; minute = substr(t, 1, 16) ":00" substr(t, 20)
  split(name($5), nb, "|"); k = minute SUBSEP nb[1]
  cat[k] = nb[2]; hits[k]++
  path = $4; sub(/\?.*/, "", path)
  if (path !~ /^\/(api|_next|rest|auth|storage)\// && path !~ /\.[a-zA-Z0-9]{2,5}$/) pages[k]++
  if ($3 == 403 || $3 == 444 || $3 == 429) blocked[k]++
  if (!(k in last) || t > last[k]) { last[k] = t; lpath[k] = substr(path, 1, 200) }
}
END {
  for (k in hits) {
    split(k, kk, SUBSEP)
    printf "insert into public.bot_hits (day, bot, category, hits, pages, blocked, last_seen, last_path) values ((timestamptz \x27%s\x27 at time zone \x27Asia/Kolkata\x27)::date, \x27%s\x27, \x27%s\x27, %d, %d, %d, \x27%s\x27, \x27%s\x27) on conflict (day, bot) do update set hits = bot_hits.hits + excluded.hits, pages = bot_hits.pages + excluded.pages, blocked = bot_hits.blocked + excluded.blocked, category = excluded.category, last_seen = greatest(bot_hits.last_seen, excluded.last_seen), last_path = case when excluded.last_seen >= coalesce(bot_hits.last_seen, excluded.last_seen) then excluded.last_path else bot_hits.last_path end;\n", kk[1], esc(kk[2]), esc(cat[k]), hits[k], pages[k], blocked[k], last[k], esc(lpath[k])
  }
}' "$work" > "$work.sql"

[ -s "$work.sql" ] || exit 0
{ echo "begin;"; cat "$work.sql"; echo "delete from public.bot_hits where day < current_date - 400; commit;"; } \
  | docker compose exec -T db psql -X -q -v ON_ERROR_STOP=1 -U postgres -d postgres >/dev/null 2>&1 \
  || log "bot log import failed"
