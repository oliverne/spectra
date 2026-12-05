import { createHash } from "node:crypto";
import { access, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { buildAll, buildCss, buildEntry } from "../../scripts/build-css.mts";

const cssEntries = ["src/spectra.css", "src/spectra-rtl.css"];

function mappedSources(result: { map: Buffer }) {
  const map = JSON.parse(result.map.toString()) as {
    sections: Array<{ map: { sources: string[] } }>;
  };
  return map.sections.flatMap((section) => section.map.sources ?? []);
}

function covers(result: { map: Buffer }, sourceFile: string) {
  return mappedSources(result).some((source) => source.endsWith(sourceFile));
}

describe("Spectra CSS build", () => {
  test("bundles imports, preserves licenses, and maps to component sources", async () => {
    const result = await buildCss();
    const css = result.css.toString();
    const minified = result.minifiedCss.toString();
    const sourceMap = JSON.parse(result.map.toString()) as {
      sections: Array<{ map: { sources: string[] } }>;
    };

    expect(css).not.toMatch(/@import\s/);
    expect(minified).not.toMatch(/@import\s/);
    expect(css).toContain("Spectra v0.1.0");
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
      "src/components/calendars.css",
      "src/components/meters.css",
      "src/components/progress.css",
      "src/components/timelines.css",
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
    const distribution = await readFile("tests/fixtures/legacy/spectre.css");

    expect(distribution.byteLength).toBe(62_359);
    expect(createHash("sha256").update(distribution).digest("hex")).toBe(
      "c7f773ca3363bc5bd54b2849c0e37435c9e1afbb353fc1d79e16d422907fb924",
    );
  });

  test("keeps the legacy experimental and RTL baselines unchanged", async () => {
    const baselines = [
      {
        path: "tests/fixtures/legacy/spectre-exp.css",
        bytes: 27_587,
        sha256: "5bcabb6c9a379b041f31091a22a565b1a4ae532c3406c37e971d8b49ade1abcd",
      },
      {
        path: "tests/fixtures/legacy/spectre-rtl.css",
        bytes: 90_020,
        sha256: "3be6f9f256981af42270ebe142ce3af5816b7114e7125c1ca123fbacfedd6a0e",
      },
    ];

    for (const baseline of baselines) {
      const contents = await readFile(baseline.path);
      expect(contents.byteLength, baseline.path).toBe(baseline.bytes);
      expect(createHash("sha256").update(contents).digest("hex"), baseline.path).toBe(
        baseline.sha256,
      );
    }
  });
});

describe("Spectra CSS entries", () => {
  test("builds every entry with file names derived from the entry basename", async () => {
    const results = await buildAll();

    expect(results.map((result) => result.entry)).toEqual(cssEntries);
    const [base, rtl] = results;

    expect(covers(base, "src/tokens.css")).toBe(true);
    expect(covers(base, "src/components/tooltips.css")).toBe(true);
    for (const promotedFile of [
      "src/components/calendars.css",
      "src/components/meters.css",
      "src/components/progress.css",
      "src/components/timelines.css",
    ]) {
      expect(covers(base, promotedFile), `base source map covers ${promotedFile}`).toBe(true);
      expect(covers(rtl, promotedFile), `rtl source map covers ${promotedFile}`).toBe(true);
    }
    expect(covers(rtl, "src/spectra-rtl.css")).toBe(true);
    expect(covers(rtl, "src/tokens.css")).toBe(true);

    expect(base.css.toString()).toContain("/*# sourceMappingURL=spectra.css.map */");
    expect(rtl.css.toString()).toContain("/*# sourceMappingURL=spectra-rtl.css.map */");

    for (const name of ["spectra", "spectra-rtl"]) {
      for (const suffix of [".css", ".css.map", ".min.css"]) {
        await expect(access(`dist/${name}${suffix}`)).resolves.toBeUndefined();
      }
    }

    for (const removedName of ["spectra-exp", "spectra-icons"]) {
      for (const suffix of [".css", ".css.map", ".min.css"]) {
        await expect(access(`dist/${removedName}${suffix}`)).rejects.toThrow();
      }
    }
  });

  test("emits one token block and the table RTL override in the RTL bundle", async () => {
    const [, rtl] = await buildAll();
    const css = rtl.css.toString();

    expect(css.match(/:root\s*\{/g)).toHaveLength(1);
    expect(css.match(/--spectra-color-primary:/g)).toHaveLength(1);
    expect(css).toContain("text-align: right");
    expect(css).not.toContain(".off-canvas");
    expect(css).not.toContain(".icon-arrow-up");
    expect(css).toContain("Spectra RTL v0.1.0");
  });

  test("defines spectra.css package distribution contract without legacy spectre outputs", async () => {
    const pkg = JSON.parse(await readFile("package.json", "utf8")) as {
      name: string;
      version: string;
      main: string;
      style: string;
      files: string[];
      contributors: Array<{ name: string }>;
    };

    expect(pkg.name).toBe("spectra.css");
    expect(pkg.main).toBe("dist/spectra.css");
    expect(pkg.style).toBe("dist/spectra.css");
    expect(pkg.files).toEqual(
      expect.arrayContaining(["dist/", "src/", "LICENSE", "README.md", "CHANGELOG.md"]),
    );
    expect(pkg.contributors.some((c) => c.name === "Yan Zhu")).toBe(true);

    for (const legacyFile of [
      "dist/spectre.css",
      "dist/spectre.min.css",
      "dist/spectre-exp.css",
      "dist/spectre-exp.min.css",
      "dist/spectre-icons.css",
      "dist/spectre-icons.min.css",
    ]) {
      await expect(access(legacyFile)).rejects.toThrow();
    }
  });

  test("builds every entry byte-identically from the same input", async () => {
    const first = await buildAll();
    const second = await buildAll();

    for (const [index, result] of first.entries()) {
      expect(second[index].css).toEqual(result.css);
      expect(second[index].map).toEqual(result.map);
      expect(second[index].minifiedCss).toEqual(result.minifiedCss);
    }
  });

  test("references every tokens.css token without redundant fallbacks", async () => {
    const tokensCss = await readFile("src/tokens.css", "utf8");
    const definedTokens = new Set(
      Array.from(tokensCss.matchAll(/(--spectra-[a-z0-9-]+)\s*:/g), (m) => m[1]),
    );
    const distCss = await readFile("dist/spectra.css", "utf8");

    const referencedTokens = new Set<string>();
    const redundantFallbacks: string[] = [];

    for (let i = 0; i < distCss.length; i++) {
      if (!distCss.startsWith("var(--spectra-", i)) continue;
      let depth = 0;
      let commaPos = -1;
      let j = i;
      for (; j < distCss.length; j++) {
        if (distCss[j] === "(") depth++;
        else if (distCss[j] === ")") {
          depth--;
          if (depth === 0) break;
        } else if (distCss[j] === "," && depth === 1 && commaPos === -1) {
          commaPos = j;
        }
      }
      const nameEnd = commaPos !== -1 ? commaPos : j;
      const tokenName = distCss.slice(i + 4, nameEnd).trim();
      referencedTokens.add(tokenName);
      if (commaPos !== -1 && definedTokens.has(tokenName)) {
        redundantFallbacks.push(tokenName);
      }
    }

    const unusedTokens = [...definedTokens].filter((token) => !referencedTokens.has(token));
    expect(unusedTokens).toEqual([]);
    expect(redundantFallbacks).toEqual([]);
  });
});
