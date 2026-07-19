#!/usr/bin/env bash
set -euo pipefail
printf 'INTERNAL_SERVICE_TOKEN=%s
' "$(openssl rand -hex 32)"
printf 'MCP_BEARER_TOKEN=%s
' "$(openssl rand -hex 32)"
printf 'BROWSER_WORKER_TOKEN=%s
' "$(openssl rand -hex 32)"
printf 'OLLAMA_GATEWAY_TOKEN=%s
' "$(openssl rand -hex 32)"
printf 'AUDIT_HASH_SECRET=%s
' "$(openssl rand -hex 32)"
printf 'CREDENTIAL_ENCRYPTION_KEY=%s
' "$(openssl rand -base64 32)"
