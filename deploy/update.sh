#!/usr/bin/env bash
# Pull the latest code from GitHub, rebuild and restart the store. Run as root.
# Same safe method as the automatic updates: built in a separate folder, the live site keeps running
# until the new version is ready.
set -euo pipefail
APP_DIR="${APP_DIR:-/opt/robodukaan}"
APP_DIR="$APP_DIR" bash "$APP_DIR/deploy/auto-update.sh"
tail -3 /var/log/robodukaan-update.log 2>/dev/null || true
echo "Check: systemctl status robodukaan"
