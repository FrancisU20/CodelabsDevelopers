#!/usr/bin/env bash
set -euo pipefail

site="$1"

expect_status() {
  local status
  status="$(curl --silent --show-error --max-time 30 --output /dev/null --write-out '%{http_code}' "$SITE_URL$2")"
  [[ "$status" == "$1" ]] || { echo "::error::$2 answered $status instead of $1"; exit 1; }
}

expect_status 200 /
expect_status 200 /invoicing
expect_status 200 /invoicing/primera-factura
expect_status 200 /invoicing/postman.json
expect_status 301 /invoicing/
expect_status 404 /missing-page

curl --silent --show-error --fail --max-time 30 "$SITE_URL/invoicing/openapi.json" | cmp - "$site/invoicing/openapi.json"
