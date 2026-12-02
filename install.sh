#!/usr/bin/env bash
# Installs or updates the Christmas theme on a CloudStack 4.21+ management server using CloudMonkey (cmk).
# Usage: ./install.sh [cmk-profile] [--domain <domain-uuid>] [--account <account-uuid>] [--host <ui-hostname>]
# With no scope it becomes the default theme for everyone, including the login page.
set -euo pipefail
cd "$(dirname "$0")"

PROFILE=""; SCOPE=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain) SCOPE+=("domainids=$2"); shift 2 ;;
    --account) SCOPE+=("accountids=$2"); shift 2 ;;
    --host) SCOPE+=("commonnames=$2"); shift 2 ;;
    -h|--help) sed -n 2,4p "$0"; exit 0 ;;
    *) PROFILE="$1"; shift ;;
  esac
done
CMK=(cmk -o json); [[ -n "$PROFILE" ]] && CMK+=(-p "$PROFILE")

NAME="Christmas"
CSS="$(cat dist/christmas.css)"
JSON="$(cat dist/theme.json)"

ID="$("${CMK[@]}" listGuiThemes name="$NAME" 2>/dev/null | python3 -c 'import json,sys
try: print(json.load(sys.stdin)["guiThemes"][0]["id"])
except Exception: pass')"

if [[ -n "$ID" ]]; then
  "${CMK[@]}" updateGuiTheme id="$ID" css="$CSS" jsonconfiguration="$JSON" ${SCOPE[@]+"${SCOPE[@]}"} >/dev/null
  echo "Updated theme $NAME ($ID)."
else
  ID="$("${CMK[@]}" createGuiTheme name="$NAME" description="Festive evergreen, cranberry and gold theme with gentle snowfall" \
    css="$CSS" jsonconfiguration="$JSON" ${SCOPE[@]+"${SCOPE[@]}"} | python3 -c 'import json,sys; print(json.load(sys.stdin)["guiThemes"]["id"])')"
  echo "Created theme $NAME ($ID)."
fi
echo "Reload the CloudStack UI to see it. Remove it with ./uninstall.sh ${PROFILE}"
