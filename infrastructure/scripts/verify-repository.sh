#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$root"
python3 scripts/validate-repository.py
printf 'Repository structure and static syntax validation passed.
'
