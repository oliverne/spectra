import { copyFile, mkdir, readdir, unlink } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildAll } from "./build-css.mts";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distOutput = path.join(repositoryRoot, "dist");
const docsSpectraOutput = path.join(repositoryRoot, "docs/public/spectra");

export async function syncDocsCss() {
  await buildAll();
  await mkdir(docsSpectraOutput, { recursive: true });

  const existingFiles = await readdir(docsSpectraOutput);
  await Promise.all(
    existingFiles
      .filter((name) => name.endsWith(".css"))
      .map((file) => unlink(path.join(docsSpectraOutput, file))),
  );

  const entries = await readdir(distOutput);
  const cssFiles = entries.filter((name) => name.endsWith(".css"));

  await Promise.all(
    cssFiles.map((file) =>
      copyFile(path.join(distOutput, file), path.join(docsSpectraOutput, file)),
    ),
  );

  console.log(`Synced ${cssFiles.length} CSS bundles to docs/public/spectra/`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await syncDocsCss();
}
