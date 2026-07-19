#!/usr/bin/env bash
set -euo pipefail
for url in http://localhost:3000/api/health http://localhost:4000/health http://localhost:4100/health http://localhost:4200/health; do
  printf '%-45s' "$url"
  curl -fsS "$url" >/dev/null && echo OK || echo FAILED
done
