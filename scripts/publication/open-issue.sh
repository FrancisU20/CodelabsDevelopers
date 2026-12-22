#!/usr/bin/env bash
set -euo pipefail

title="$1"
body="$2"
open_issues="$(gh issue list --app github-actions --state open --limit 200 --json title --jq '.[].title')"

if grep --quiet --line-regexp --fixed-strings -- "$title" <<<"$open_issues"; then
  echo "Already reported: $title"
  exit 0
fi

gh issue create --title "$title" --body "$body"
