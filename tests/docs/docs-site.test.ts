import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, test } from "vitest";

const docsDist = path.resolve("docs/dist");

async function exists(targetPath: string) {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function collectHtmlFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectHtmlFiles(fullPath)));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      files.push(fullPath);
    }
  }

  return files;
}

describe("Astro documentation build", () => {
  test("includes all synced Spectra CSS bundles in docs/dist/spectra/", async () => {
    const bundles = ["spectra.css", "spectra.min.css", "spectra-rtl.css", "spectra-rtl.min.css"];

    for (const bundle of bundles) {
      expect(await exists(path.join(docsDist, "spectra", bundle)), bundle).toBe(true);
    }

    for (const removed of [
      "spectra-exp.css",
      "spectra-exp.min.css",
      "spectra-icons.css",
      "spectra-icons.min.css",
    ]) {
      expect(await exists(path.join(docsDist, "spectra", removed)), removed).toBe(false);
    }
  });

  test("generates all 105 expected EN and KO static routes", async () => {
    const htmlFiles = await collectHtmlFiles(docsDist);
    expect(htmlFiles.length).toBe(105);

    const requiredRoutes = [
      "index.html",
      "gallery/index.html",
      "tokens/index.html",
      "docs/getting-started/index.html",
      "docs/theming/index.html",
      "docs/migration/index.html",
      "docs/browsers/index.html",
      "docs/elements/buttons/index.html",
      "docs/layout/grid/index.html",
      "docs/components/modals/index.html",
      "docs/components/calendars/index.html",
      "docs/utilities/colors/index.html",
      "docs/rtl/rtl/index.html",
      "ko/index.html",
      "ko/gallery/index.html",
      "ko/tokens/index.html",
      "ko/docs/getting-started/index.html",
      "ko/docs/elements/buttons/index.html",
      "ko/docs/rtl/rtl/index.html",
      "404.html",
    ];

    for (const route of requiredRoutes) {
      expect(await exists(path.join(docsDist, route)), route).toBe(true);
    }
  });

  test("resolves every internal href and src in built HTML", async () => {
    const htmlFiles = await collectHtmlFiles(docsDist);
    const broken: string[] = [];
    const attrPattern = /\b(?:href|src)=["'](\/[^"'#?]+)(?:[#?][^"']*)?["']/g;

    for (const file of htmlFiles) {
      const raw = await readFile(file, "utf8");
      // Strip srcdoc attributes so embedded preview snippet anchors aren't parsed as outer links
      const stripped = raw.replace(/\ssrcdoc="[^"]*"/g, "");

      for (const match of stripped.matchAll(attrPattern)) {
        const refPath = match[1];
        if (refPath.startsWith("//")) continue;

        const clean = refPath.replace(/^\/+/, "");
        const directFile = path.join(docsDist, clean);
        const indexFile = path.join(docsDist, clean, "index.html");

        if (!(await exists(directFile)) && !(await exists(indexFile))) {
          broken.push(`${path.relative(docsDist, file)} -> ${refPath}`);
        }
      }
    }

    expect(broken).toEqual([]);
  });
});
