#!/usr/bin/env bash
set -euo pipefail

status="$(curl --silent --show-error --max-time 30 --retry 3 --output live-release.json \
  --write-out '%{http_code}' "$SITE_URL/release.json")"

case "$status" in
  200) ;;
  404) rm live-release.json ;;
  *)
    echo "::error::The live site answered $status"
    exit 1
    ;;
esac
