# Spectra

**Spectra** (`spectra.css`) is a lightweight, responsive, pure CSS UI framework derived from [Spectre.css](https://github.com/picturepan2/spectre) v0.5.9.

- **Pure Standard CSS** — No Sass compiler, no cascade layers, and zero JavaScript runtime required.
- **shadcn/ui-Inspired Design Tokens (`--spectra-*`)** — Monochrome neutral palette, 16px root, 4px spacing grid, crisp 1px borders, and subtle radii/shadows customizable globally on `:root` or per-container without rebuilding.
- **Preserved Public Classes** — Keeps Spectre.css class names (`.btn`, `.card`, `.columns`, `.modal`, etc.).
- **Two Modular Bundles** — `spectra.css` (core + 24 components including Calendars, Meters, Progress, and Timelines) and `spectra-rtl.css` (RTL bundle).

## Installation & Usage

Install via pnpm / npm:

```bash
pnpm add spectra.css
```

Import from your bundler or CSS:

```css
@import "spectra.css";
/* Or RTL bundle */
@import "spectra.css/dist/spectra-rtl.min.css";
```

Or include the built files from `dist/` in your HTML `<head>`:

```html
<link rel="stylesheet" href="dist/spectra.min.css" />
<!-- Or RTL bundle -->
<link rel="stylesheet" href="dist/spectra-rtl.min.css" />
```

## Runtime Theming with `--spectra-*`

Override design tokens in your own stylesheet loaded after `spectra.css`:

```css
:root {
  --spectra-color-primary: #0284c7;
  --spectra-color-primary-hover: #0369a1;
  --spectra-color-primary-active: #075985;
  --spectra-color-focus-ring: rgb(2 132 199 / 20%);
  --spectra-border-radius: 0.5rem;
}
```

Or scope overrides to a specific container:

```html
<div class="card" style="--spectra-color-primary: #059669;">
  <button class="btn btn-primary">Scoped Emerald</button>
</div>
```

## Development & Documentation Commands

Requires **Node.js 24** and **pnpm 12**.

```bash
pnpm install          # Install dependencies (root + docs Astro workspace)
pnpm build            # Build CSS bundles into dist/
pnpm build:docs       # Sync CSS bundles and build the Astro docs site (docs/dist/)
pnpm dev:docs         # Start the Astro documentation dev server
pnpm preview:docs     # Preview the built Astro docs site locally
pnpm check            # Run Biome lint/format checks
pnpm test             # Run Vitest build & docs contract tests (run pnpm build:docs first)
pnpm test:visual      # Build docs/CSS and run Playwright CSS parity & docs site E2E tests
```

## Migrating from Spectre.css

- **Package & file names**: Replace `spectre.css` / `spectre*.css` with `spectra.css` / `spectra*.css`.
- **No Sass API**: `_variables.scss` and `_mixins.scss` have been removed. Customize styles at runtime with `--spectra-*` CSS custom properties instead of Sass variables.
- **Preserved public classes**: Existing class names (`.btn`, `.card`, `.columns`, `.modal`, etc.) remain unchanged; default visual tokens now follow a neutral, monochrome 16px-root design system.
- **Streamlined Bundles**: `spectra-exp.css` and `spectra-icons.css` were removed. Calendars, Meters, Progress, and Timelines were promoted into `spectra.css`.
- **Browser baseline**: IE 10/11 and EdgeHTML are no longer supported.

## Browser Support

- Chrome & Edge (last 2 major versions)
- Firefox (last 2 major versions and Firefox ESR)
- Safari & iOS Safari 16.4+

Internet Explorer and EdgeHTML are not supported.

## Origin & License

Spectra is derived from **Spectre.css v0.5.9** by Yan Zhu (`github.com/picturepan2/spectre`).
Released under the [MIT License](LICENSE).
