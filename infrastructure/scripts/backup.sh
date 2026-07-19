#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
DEST="${BACKUP_DIR:-/var/backups/moguls-os}/$STAMP"
mkdir -p "$DEST"
cd "$ROOT"
docker compose exec -T postgres pg_dump -U moguls -d moguls -Fc > "$DEST/database.dump"
tar -czf "$DEST/configuration.tar.gz" .env compose.yaml config infrastructure docs --exclude='docs/product/reference/*.pdf'
sha256sum "$DEST"/* > "$DEST/SHA256SUMS"
echo "$DEST"
