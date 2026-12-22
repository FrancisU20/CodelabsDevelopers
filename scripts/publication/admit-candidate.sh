#!/usr/bin/env bash
set -euo pipefail

release=contract-release
options=(--candidate "$release/candidate" --channel production)
[[ ! -d "$release/published" ]] || options+=(--published "$release/published")
[[ ! -d "$release/restored" ]] || options+=(--restored "$release/restored")
[[ ! -f "$release/candidate/decision.json" ]] || options+=(--decision "$release/candidate/decision.json")

npm run --silent contract:admit -- "${options[@]}"
npm run --silent guides:review -- --candidate "$release/candidate" --channel production | tee guides-review.txt
