#!/usr/bin/env bash
set -euo pipefail

aws s3 cp "$1/release.json" "s3://$SITE_BUCKET/release.json" --only-show-errors --cache-control no-cache
