#!/usr/bin/env bash
set -euo pipefail
curl -sS -X POST "${MOGULS_API_URL:-http://localhost:4000}/v1/missions" \
  -H 'content-type: application/json' \
  -H "x-organization-id: ${DEFAULT_ORGANIZATION_ID}" \
  -H "x-user-id: ${DEFAULT_USER_ID}" \
  -d '{"companyId":"00000000-0000-0000-0000-000000000101","intent":"Audit MOGULS OS and create a prioritized remediation plan.","executionMode":"shadow"}'
