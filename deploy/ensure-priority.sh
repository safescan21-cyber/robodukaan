#!/usr/bin/env bash
# Who gets the CPU first on this server. Runs from auto-update.sh as root; does nothing once applied.
#
# The shop, its database, the AI chat model and website updates all share a small VPS (2 CPU cores).
# Without priorities, one chat answer or an update build could take most of the CPU and pages got slow
# (even robots.txt took 3–6 s). Now:
#   • the website gets 10× the CPU share of background jobs whenever both want it
#   • the AI chat model may use at most 40% of the server's CPU (0.8 of 2 cores) and has the lowest share
#   • website updates (the 10–40 minute build) and the monitor/report jobs have a low share
# Shares only matter when the CPU is busy – when the server is quiet, everything runs at full speed.
set -uo pipefail
[ "$(id -u)" -eq 0 ] || { echo "Please run as root."; exit 1; }
LOG=/var/log/robodukaan-update.log
cores=$(nproc 2>/dev/null || echo 2)
chat_quota=$(( cores * 40 ))   # % of one core, e.g. 80% on 2 cores
changed=""

put() {   # put <unit> <file> <content>: write a systemd drop-in only if it differs
  local dir="/etc/systemd/system/$1.d" file="/etc/systemd/system/$1.d/$2"
  mkdir -p "$dir"
  if [ "$(cat "$file" 2>/dev/null)" != "$3" ]; then printf '%s\n' "$3" > "$file"; changed="$changed $1"; fi
}

put robodukaan.service zz-priority.conf "[Service]
CPUWeight=1000
IOWeight=1000"

put robodukaan-update.service zz-priority.conf "[Service]
CPUWeight=20
IOWeight=20"

for u in robodukaan-monitor.service robodukaan-report.service robodukaan-backup.service; do
  [ -f "/etc/systemd/system/$u" ] && put "$u" zz-priority.conf "[Service]
CPUWeight=20"
done

# Later file name wins over ollama.service.d/pcbdukaan.conf (written by ensure-chat.sh).
[ -f /etc/systemd/system/ollama.service ] || [ -d /etc/systemd/system/ollama.service.d ] && \
  put ollama.service zz-limits.conf "[Service]
CPUQuota=${chat_quota}%
CPUWeight=10
IOWeight=10
Nice=15
Environment=OLLAMA_KEEP_ALIVE=10m"

[ -z "$changed" ] && exit 0
systemctl daemon-reload
# CPU/IO weights take effect on reload; the chat model restarts to pick up its new limit (a few seconds).
case "$changed" in *ollama.service*) systemctl is-active --quiet ollama && systemctl restart ollama ;; esac
echo "$(date '+%F %T') CPU priorities set ($cores cores, chat max ${chat_quota}%):$changed" >> "$LOG"
