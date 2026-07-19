#!/usr/bin/env bash
set -euo pipefail
curl -sS -X POST "${BROWSER_WORKER_URL:-http://localhost:4200}/scan" \
  -H 'content-type: application/json' \
  -H "authorization: Bearer ${BROWSER_WORKER_TOKEN}" \
  -d '{"url":"https://example.com","maxPages":10,"consentConfirmed":true}'
