# Project Instructions

- Respond in Korean. Write all commit messages in English using Conventional Commits.
- Read `planning/handoff.md`, `planning/plan.md`, and `planning/progress.md` before project work. Keep planning records in `planning/`; `docs/` is the Astro documentation website.
- Use Node.js 24 and the pnpm version pinned in `package.json`. Preserve `pnpm-lock.yaml`.
- Build Spectra with standard CSS, `--spectra-*` custom properties, and small TypeScript scripts. Prefer minimal vertical slices.
- Preserve public classes, default appearance, external style overrides, and upstream license notices (`LICENSE`, `CHANGELOG.md` history, CSS header banners). Do not introduce cascade layers.
- Library CSS bundles are built into `dist/` via `pnpm build`.
- For behavior changes, write a failing test first when practical. Run `pnpm check`, `pnpm build`, `pnpm build:docs`, and `pnpm test`; run `pnpm test:visual` for CSS or visual behavior changes.
- Preserve unrelated changes. Ask before destructive actions; push or publish only when explicitly requested.
