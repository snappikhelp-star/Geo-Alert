---
name: Vite plugin peer-dependency duplication breaks cross-artifact typecheck
description: Adding a Vite plugin that pulls in terser (e.g. vite-plugin-pwa via workbox-build) can cause pnpm to install two content-addressed copies of the `vite` package, breaking TypeScript's structural typing across unrelated artifacts in the monorepo.
---

## Symptom

After adding `vite-plugin-pwa` (or any plugin whose deps transitively require `terser`) to one artifact, `pnpm run typecheck` starts failing in a *different, untouched* artifact with errors like:

```
Type 'import(".../vite@7.3.5_..._terser@5.48.0.../vite/dist/node/index").Plugin<any>' is not assignable to type 'import(".../vite@7.3.5_.../vite/dist/node/index").Plugin<any>'
```

The two import paths differ only in whether `terser` is part of the resolved peer set — same version string, different pnpm content-addressed store entries, so TypeScript treats them as unrelated nominal types.

## Root cause

`vite` has `terser` as an optional peer dependency (only used if `build.minify === 'terser'`). Because `vite-plugin-pwa` → `workbox-build` depends on `terser` directly, pnpm creates a separate resolution of `vite` for the parts of the dependency graph that can "see" `terser`, versus parts that can't. Any artifact whose plugin chain (e.g. `@replit/vite-plugin-cartographer`) imports types from `vite` ends up importing from whichever of the two duplicate instances its own node_modules resolves to — and cross-artifact type comparisons (e.g. Plugin<any>) then fail.

## Fix

Add `terser` as an explicit devDependency at the workspace root (`package.json`), then `pnpm install`. This makes `terser` visible everywhere so pnpm resolves `vite` to a single instance across the whole workspace, and the duplicate disappears from the lockfile.

**Why:** without this, pnpm's peer-dependency-based deduplication splits `vite` per-branch of the dependency tree even though the semver is identical, and that split is invisible until a full `pnpm run typecheck` is run — `tsc -p <single-artifact>` in isolation will pass fine.

**How to apply:** whenever you add a new Vite plugin (PWA, workbox, image optimization, etc.) to any artifact, always re-run the full-workspace `pnpm run typecheck` (not just the touched artifact's typecheck) before considering the change done. If it breaks with a "Plugin<any> is not assignable" style error mentioning duplicate `vite@<version>(...)` hashes in the lockfile, check `grep -n "^  vite@" pnpm-lock.yaml` for more than one entry and add the offending peer (usually `terser`) as a root devDependency to collapse them back to one.
