#!/usr/bin/env python3
from pathlib import Path
import hashlib, json
ROOT=Path(__file__).resolve().parents[1]
exclude={'MANIFEST.sha256','TREE.txt','FILE_INDEX.json'}
files=[]
for p in sorted(ROOT.rglob('*')):
    if not p.is_file() or any(part in {'node_modules','.next','dist','.git'} for part in p.parts): continue
    rel=p.relative_to(ROOT).as_posix()
    if rel in exclude: continue
    digest=hashlib.sha256(p.read_bytes()).hexdigest()
    files.append({'path':rel,'bytes':p.stat().st_size,'sha256':digest})
(ROOT/'MANIFEST.sha256').write_text(''.join(f"{x['sha256']}  {x['path']}\n" for x in files),encoding='utf-8')
(ROOT/'TREE.txt').write_text('\n'.join(x['path'] for x in files)+'\n',encoding='utf-8')
(ROOT/'FILE_INDEX.json').write_text(json.dumps({'file_count':len(files),'files':files},indent=2)+'\n',encoding='utf-8')
print(f'Wrote manifest for {len(files)} files.')
