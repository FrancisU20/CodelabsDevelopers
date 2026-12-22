#!/usr/bin/env bash
set -euo pipefail

live=live-release.json

expect_no_publication() {
  local recorded
  recorded="$(gh release list --repo "$GITHUB_REPOSITORY" --limit 500 --json tagName \
    --jq 'map(select(.tagName | startswith("portal-"))) | length')"
  [[ "$recorded" == 0 ]] || { echo "::error::The live site lost release.json. Pin a portal release to restore it"; exit 1; }
}

status="$(curl --silent --show-error --max-time 30 --retry 3 --output "$live" --write-out '%{http_code}' \
  "$SITE_URL/release.json")"

case "$status" in
  200) ;;
  403 | 404)
    rm -f "$live"
    [[ -f publication/pinned-release ]] || expect_no_publication
    ;;
  *)
    echo "::error::The live site answered $status"
    exit 1
    ;;
esac
