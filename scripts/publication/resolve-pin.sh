#!/usr/bin/env bash
set -euo pipefail

pin=publication/pinned-release
[[ -f "$pin" ]] || exit 0

tag="$(<"$pin")"
[[ "$tag" =~ ^portal-[0-9]+-[0-9]+-[0-9]+$ ]] || { echo "::error::Invalid release in $pin" >&2; exit 1; }

echo "tag=$tag"
echo "action=restore"
