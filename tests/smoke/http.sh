#!/usr/bin/env bash
set -euo pipefail
curl -fsS http://localhost:3000/api/health
curl -fsS http://localhost:4000/health
curl -fsS http://localhost:4100/health
curl -fsS http://localhost:4200/health
