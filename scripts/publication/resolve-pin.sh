#!/usr/bin/env bash
set -euo pipefail

pin=publication/pinned-release
[[ -f "$pin" ]] || exit 0

tag="$(<"$pin")"
[[ "$tag" =~ ^portal-[0-9]+-[0-9]+-[0-9]+$ ]] || { echo "::error::Invalid release in $pin" >&2; exit 1; }
gh release download "$tag" --repo "$GITHUB_REPOSITORY" --pattern release.json --dir pinned

echo "tag=$tag"
if [[ -f live-release.json ]] && cmp --silent live-release.json pinned/release.json; then
  echo "action=none"
else
  echo "action=restore"
fi
