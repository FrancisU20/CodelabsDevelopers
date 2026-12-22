#!/usr/bin/env bash
set -euo pipefail

site="$1"
bucket="s3://$SITE_BUCKET"
page_filters=(--exclude '_next/static/*' --exclude release.json)
page_cache='public,max-age=0,s-maxage=300,must-revalidate'

test -f "$site/index.html"
test -f "$site/404.html"
test -f "$site/release.json"

aws s3 sync "$site/_next/static" "$bucket/_next/static" --only-show-errors \
  --cache-control 'public,max-age=31536000,immutable'
aws s3 sync "$site" "$bucket" --only-show-errors "${page_filters[@]}" --cache-control "$page_cache"
aws s3 sync "$site" "$bucket" --only-show-errors "${page_filters[@]}" --cache-control "$page_cache" --delete

invalidation="$(aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths '/*' \
  --query Invalidation.Id --output text)"
aws cloudfront wait invalidation-completed --distribution-id "$DISTRIBUTION_ID" --id "$invalidation"
