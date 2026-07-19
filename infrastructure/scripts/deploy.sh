#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
test -f .env || { echo ".env is required" >&2; exit 1; }
docker compose pull postgres redis minio otel-collector prometheus grafana || true
docker compose build --pull
docker compose up -d --remove-orphans
docker compose ps
