import { copyFile, mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildAll } from "./build-css.mts";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const phaseOneOutput = path.join(repositoryRoot, "build/phase-01");
const docsSpectraOutput = path.join(repositoryRoot, "docs/public/spectra");

export async function syncDocsCss() {
  await buildAll();
  await mkdir(docsSpectraOutput, { recursive: true });

  const entries = await readdir(phaseOneOutput);
  const cssFiles = entries.filter((name) => name.endsWith(".css"));

  await Promise.all(
    cssFiles.map((file) =>
      copyFile(path.join(phaseOneOutput, file), path.join(docsSpectraOutput, file)),
    ),
  );

  console.log(`Synced ${cssFiles.length} CSS bundles to docs/public/spectra/`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await syncDocsCss();
}
