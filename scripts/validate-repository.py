#!/usr/bin/env python3
from pathlib import Path
import json, re, sys, yaml
ROOT=Path(__file__).resolve().parents[1]
errors=[]
required=['package.json','pnpm-workspace.yaml','apps/web/package.json','apps/orchestrator/package.json','apps/worker/package.json','apps/mcp-gateway/package.json','supabase/migrations/0001_extensions_and_types.sql','supabase/migrations/0009_hardening_and_foreign_keys.sql','PROJECT_MANIFEST.json']
for rel in required:
    if not (ROOT/rel).exists(): errors.append(f'missing:{rel}')
for p in ROOT.rglob('*.json'):
    if any(part in {'node_modules','.next','dist'} for part in p.parts): continue
    try: json.loads(p.read_text(encoding='utf-8'))
    except Exception as exc: errors.append(f'json:{p.relative_to(ROOT)}:{exc}')
for p in list(ROOT.rglob('*.yaml'))+list(ROOT.rglob('*.yml')):
    try: yaml.safe_load(p.read_text(encoding='utf-8'))
    except Exception as exc: errors.append(f'yaml:{p.relative_to(ROOT)}:{exc}')
# Basic SQL guards.
sql='\n'.join(p.read_text(encoding='utf-8') for p in sorted((ROOT/'supabase/migrations').glob('*.sql')))
for table in ['organizations','companies','projects','moguls','agents','missions','mission_tasks','approvals','audit_events','knowledge_items','outcomes','contacts','opportunities','invoices','risks','people']:
    if not re.search(rf'create table\s+{re.escape(table)}\b',sql,re.I): errors.append(f'sql_table:{table}')
if 'row level security' not in sql.lower(): errors.append('sql:rls_missing')
if errors:
    print('\n'.join(errors),file=sys.stderr);sys.exit(1)
print(f'Validated {sum(1 for p in ROOT.rglob("*") if p.is_file())} files.')
