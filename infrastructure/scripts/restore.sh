#!/usr/bin/env bash
set -euo pipefail
DUMP="${1:?Usage: restore.sh /path/to/database.dump}"
cd "$(dirname "$0")/../.."
docker compose exec -T postgres pg_restore -U moguls -d moguls --clean --if-exists < "$DUMP"
