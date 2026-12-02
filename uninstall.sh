#!/usr/bin/env bash
# Removes the Christmas theme. Usage: ./uninstall.sh [cmk-profile]
set -euo pipefail
CMK=(cmk -o json); [[ -n "${1:-}" ]] && CMK+=(-p "$1")
ID="$("${CMK[@]}" listGuiThemes name=Christmas | python3 -c 'import json,sys
try: print(json.load(sys.stdin)["guiThemes"][0]["id"])
except Exception: pass')"
[[ -z "$ID" ]] && { echo "No Christmas theme found."; exit 0; }
"${CMK[@]}" removeGuiTheme id="$ID" >/dev/null && echo "Removed theme $ID. Reload the UI."
