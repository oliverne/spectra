import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { buildCss, buildEntry } from "../../scripts/build-css.mts";

describe("Phase 1 CSS build", () => {
  test("bundles imports, preserves licenses, and maps to component sources", async () => {
    const result = await buildCss();
    const css = result.css.toString();
    const minified = result.minifiedCss.toString();
    const sourceMap = JSON.parse(result.map.toString()) as {
      sections: Array<{ map: { sources: string[] } }>;
    };

    expect(css).not.toMatch(/@import\s/);
    expect(minified).not.toMatch(/@import\s/);
    expect(css).toContain("Spectra v0.1.0-dev");
    expect(css).toContain("Derived from Spectre.css v0.5.9");
    expect(minified).toContain("MIT License");
    for (const sourceFile of [
      "src/components/typography.css",
      "src/components/asian.css",
      "src/components/tables.css",
      "src/components/buttons.css",
      "src/components/forms.css",
      "src/components/labels.css",
      "src/components/codes.css",
      "src/components/media.css",
      "src/layout/layout.css",
      "src/layout/hero.css",
      "src/layout/navbar.css",
      "src/components/accordions.css",
      "src/components/avatars.css",
      "src/components/badges.css",
      "src/components/breadcrumbs.css",
      "src/components/bars.css",
      "src/components/cards.css",
      "src/components/chips.css",
      "src/components/dropdowns.css",
      "src/components/empty.css",
      "src/components/menus.css",
      "src/components/modals.css",
      "src/components/navs.css",
      "src/components/pagination.css",
      "src/components/panels.css",
      "src/components/popovers.css",
      "src/components/steps.css",
      "src/components/tabs.css",
      "src/components/tiles.css",
      "src/components/toasts.css",
      "src/components/tooltips.css",
      "src/utilities/animations.css",
      "src/utilities/colors.css",
      "src/utilities/cursors.css",
      "src/utilities/display.css",
      "src/utilities/divider.css",
      "src/utilities/loading.css",
      "src/utilities/position.css",
      "src/utilities/shapes.css",
      "src/utilities/text.css",
    ]) {
      expect(
        sourceMap.sections.some((section) =>
          section.map.sources.some((source) => source.endsWith(sourceFile)),
        ),
        `source map covers ${sourceFile}`,
      ).toBe(true);
    }
  });

  test("produces byte-identical output from the same input", async () => {
    const first = await buildCss();
    const second = await buildCss();

    expect(second.css).toEqual(first.css);
    expect(second.map).toEqual(first.map);
    expect(second.minifiedCss).toEqual(first.minifiedCss);
  });

  test("rejects a missing import", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "spectra-missing-import-"));
    const entry = path.join(directory, "entry.css");
    await writeFile(entry, '@import "./missing.css";\n');

    await expect(buildEntry(entry, path.join(directory, "output"))).rejects.toThrow();
  });

  test("rejects invalid CSS", async () => {
    const directory = await mkdtemp(path.join(tmpdir(), "spectra-invalid-css-"));
    const entry = path.join(directory, "entry.css");
    await writeFile(entry, ".btn { color: rgb(1, 2; }\n");

    await expect(buildEntry(entry, path.join(directory, "output"))).rejects.toThrow();
  });

  test("keeps the legacy distribution baseline unchanged", async () => {
    const [distribution, documentationCopy] = await Promise.all([
      readFile("dist/spectre.css"),
      readFile("docs/dist/spectre.css"),
    ]);

    expect(documentationCopy).toEqual(distribution);
    expect(distribution.byteLength).toBe(62_359);
  });
});
