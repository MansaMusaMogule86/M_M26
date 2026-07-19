# Lockfile Notice

The generation environment had no package-registry network access, so it could not resolve the dependency graph and produce an honest `pnpm-lock.yaml`. All direct dependency versions are pinned exactly. On the first network-connected setup, run:

```bash
pnpm install --no-frozen-lockfile
pnpm verify
```

Then commit the generated `pnpm-lock.yaml` and change CI back to `pnpm install --frozen-lockfile`.
