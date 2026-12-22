#!/usr/bin/env bash
set -euo pipefail

export site="$1"
page_locations='s#.*<loc>https://[^/]*\([^<]*\)</loc>.*#\1#p'

expect_status() {
  local status
  status="$(curl --silent --show-error --max-time 30 --output /dev/null --write-out '%{http_code}' "$SITE_URL$2")"
  [[ "$status" == "$1" ]] || { echo "::error::$2 answered $status instead of $1"; exit 1; }
}

expect_content() {
  curl --silent --show-error --fail --max-time 30 "$SITE_URL$1" | cmp --silent - "$site$2" ||
    { echo "::error::$1 differs from the published site"; exit 1; }
}

expect_page() {
  local file="$1.html"
  [[ "$1" != / ]] || file=/index.html
  expect_content "$1" "$file"
}

export -f expect_content expect_page

expect_status 301 /invoicing/
expect_status 404 /missing-page
expect_content /invoicing/openapi.json /invoicing/openapi.json
expect_content /invoicing/postman.json /invoicing/postman.json
sed -n "$page_locations" "$site/sitemap.xml" | xargs -n 1 -P 4 bash -o pipefail -c 'expect_page "$1"' _
