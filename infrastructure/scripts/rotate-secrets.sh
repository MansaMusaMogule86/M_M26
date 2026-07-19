#!/usr/bin/env bash
set -euo pipefail
printf 'Rotate these credentials through your secret manager, not this script output:
'
printf 'INTERNAL_SERVICE_TOKEN MCP_BEARER_TOKEN CREDENTIAL_ENCRYPTION_KEY AUDIT_HASH_SECRET BROWSER_WORKER_TOKEN OLLAMA_GATEWAY_TOKEN
'
printf 'After rotation, restart services and invalidate previous tokens.
'
