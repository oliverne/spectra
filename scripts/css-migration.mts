import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { transform } from "lightningcss";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceRoot = path.join(repositoryRoot, "src");

type BundleName = "base" | "exp" | "icons";

type BundlePreset = { entry: string; legacy: string };

const bundlePresets: Record<BundleName, BundlePreset> = {
  base: { entry: "src/spectre.scss", legacy: "dist/spectre.css" },
  exp: { entry: "src/spectre-exp.scss", legacy: "dist/spectre-exp.css" },
  icons: { entry: "src/spectre-icons.scss", legacy: "dist/spectre-icons.css" },
};

export type BundleOptions = {
  bundle?: BundleName;
  entry?: string;
  legacy?: string;
};

type BundleContext = {
  entryPath: string;
  legacyPath: string;
  name: BundleName;
};

function resolveBundle(options: BundleOptions = {}): BundleContext {
  const name = options.bundle ?? "base";
  if (!Object.hasOwn(bundlePresets, name)) {
    throw new Error(
      `Invalid bundle: ${String(name)}. Expected one of ${Object.keys(bundlePresets).join(", ")}.`,
    );
  }
  const preset = bundlePresets[name];
  return {
    entryPath: path.resolve(repositoryRoot, options.entry ?? preset.entry),
    legacyPath: path.resolve(repositoryRoot, options.legacy ?? preset.legacy),
    name,
  };
}

type ConstructCounts = {
  colorFunctions: number;
  conditionals: number;
  extends: number;
  interpolations: number;
  loops: number;
  mixinIncludes: number;
  nestingReferences: number;
};

type LegacyInspection = {
  classes: string[];
  keyframes: string[];
  mediaQueries: string[];
  nextComponent: string | null;
  path: string;
  properties: string[];
  startSelector: string;
};

export type ComponentInspection = {
  component: string;
  legacy: LegacyInspection | null;
  legacyUnavailableReason: string | null;
  manualReview: string[];
  schemaVersion: 1;
  source: {
    classes: string[];
    counts: ConstructCounts;
    localVariables: string[];
    mixinIncludes: string[];
    path: string;
    variableReferences: string[];
  };
};

export type VerificationReport = {
  component: string;
  missingClasses: string[];
  missingKeyframes: string[];
  missingMediaQueries: string[];
  missingProperties: string[];
  ok: boolean;
  syntaxError: string | null;
  targets: string[];
  unresolvedSass: string[];
  warnings: string[];
};

function relativeToRepository(filename: string) {
  return path.relative(repositoryRoot, filename).split(path.sep).join("/");
}

function sortedUnique(values: Iterable<string>) {
  return [...new Set(values)].sort((left, right) => left.localeCompare(right));
}

function matches(source: string, pattern: RegExp) {
  return source.match(pattern)?.length ?? 0;
}

function stripComments(source: string) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
}

function extractClasses(source: string) {
  const withoutComments = stripComments(source);
  const classes: string[] = [];
  const classPattern = /\.([A-Za-z_][A-Za-z0-9_-]*)/g;

  for (const match of withoutComments.matchAll(classPattern)) {
    const end = (match.index ?? 0) + match[0].length;
    if (withoutComments.startsWith("#{", end)) {
      continue;
    }
    classes.push(match[1]);
  }

  return sortedUnique(classes);
}

function extractMediaQueries(source: string) {
  return sortedUnique(
    [...source.matchAll(/@media\s*\(([^)]+)\)/g)].map((match) =>
      match[1].replace(/\s+/g, " ").trim(),
    ),
  );
}

function extractProperties(source: string) {
  const properties = [...stripComments(source).matchAll(/^\s*([-A-Za-z][\w-]*)\s*:\s+/gm)]
    .map((match) => match[1])
    .filter((property) => !/^-(?:moz|ms|o|webkit)-/.test(property));
  return sortedUnique(properties);
}

function extractKeyframes(source: string) {
  return sortedUnique(
    [...stripComments(source).matchAll(/@keyframes\s+([A-Za-z_][\w-]*)/g)].map((match) => match[1]),
  );
}

function firstAtRuleBoundary(source: string) {
  const match = stripComments(source).match(/^\s*(@keyframes\s+[A-Za-z_][\w-]*)/m);
  return match ? match[1].replace(/\s+/g, " ") : null;
}

function firstSelector(source: string) {
  const input = stripComments(source);
  let blockStart = 0;
  let depth = 0;
  let quote: '"' | "'" | null = null;
  let escaped = false;

  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];
    if (quote) {
      if (escaped) {
        escaped = false;
      } else if (character === "\\") {
        escaped = true;
      } else if (character === quote) {
        quote = null;
      }
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      continue;
    }

    if (character === "{" && input[index - 1] !== "#") {
      if (depth === 0) {
        const prelude = input.slice(blockStart, index).trim();
        if (prelude.startsWith("@")) {
          if (!/^@(?:function|mixin)\b/.test(prelude)) {
            return null;
          }
        } else if (prelude.startsWith("%")) {
          // Placeholder selectors only emit through `@extend`, so they never start a slice in the
          // compiled bundle. Skip the block and keep scanning for the first emitted selector.
        } else if (prelude) {
          return prelude.split(",", 1)[0].trim();
        }
      }
      depth += 1;
      continue;
    }
    if (character === "}" && depth > 0) {
      depth -= 1;
      if (depth === 0) blockStart = index + 1;
      continue;
    }
    if (character === ";" && depth === 0) {
      blockStart = index + 1;
    }
  }

  return null;
}

function selectorOffset(css: string, selector: string, from = 0) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(^|\\n)\\s*${escaped}(?=\\s*[,\\{.:#\\[])`, "gm");
  pattern.lastIndex = from;
  const match = pattern.exec(css);
  if (!match) {
    return -1;
  }
  return (match.index ?? 0) + (match[1] ? match[1].length : 0);
}

function assertComponentName(component: string) {
  if (!/^[a-z0-9][a-z0-9/-]*$/.test(component) || component.includes("..")) {
    throw new Error(`Invalid component name: ${component}`);
  }
}

async function resolveSourcePath(component: string) {
  assertComponentName(component);
  const parts = component.split("/");
  const basename = parts.pop();
  if (!basename) {
    throw new Error(`Invalid component name: ${component}`);
  }
  const directory = path.join(sourceRoot, ...parts);
  const parentDirectory = parts.at(-1) ?? null;
  const candidates = [
    path.join(directory, `_${basename}.scss`),
    path.join(directory, `${basename}.scss`),
    // `icons/core` resolves to `src/icons/_icons-core.scss`, the directory-prefixed partial that
    // `src/spectre-icons.scss` imports as `icons/icons-core`.
    ...(parentDirectory === null
      ? []
      : [
          path.join(directory, `_${parentDirectory}-${basename}.scss`),
          path.join(directory, `${parentDirectory}-${basename}.scss`),
        ]),
  ];

  for (const candidate of candidates) {
    try {
      await readFile(candidate);
      return candidate;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
    }
  }

  throw new Error(`Sass source not found for component: ${component}`);
}

async function entryImports(context: BundleContext) {
  const entry = await readFile(context.entryPath, "utf8");
  return [...entry.matchAll(/@import\s+["']([^"']+)["']\s*;/g)].map((match) => match[1]);
}

// `src/spectre-icons.scss` imports `icons/icons-core`, whose source is `src/icons/_icons-core.scss`.
// Report and resolve the directory-prefixed partial as `icons/core` so component names stay short.
function shortComponentName(component: string) {
  const parts = component.split("/");
  if (parts.length < 2) return component;
  const directory = parts.at(-2) ?? "";
  const basename = parts.at(-1) ?? "";
  const prefix = `${directory}-`;
  if (!basename.startsWith(prefix)) return component;
  return [...parts.slice(0, -2), `${directory}/${basename.slice(prefix.length)}`].join("/");
}

async function legacySlice(component: string, context: BundleContext) {
  const imports = await entryImports(context);
  const componentIndex = imports.map(shortComponentName).indexOf(shortComponentName(component));
  if (componentIndex === -1) {
    return null;
  }

  const legacyBundle = await readFile(context.legacyPath, "utf8");
  let cursor = 0;
  let start = -1;
  let startSelector: string | null = null;
  let end = -1;
  let nextComponent: string | null = null;
  for (const [index, candidate] of imports.entries()) {
    const candidatePath = await resolveSourcePath(candidate);
    const candidateSource = expandStringInterpolations(await readFile(candidatePath, "utf8"));
    const candidateSelector = firstSelector(candidateSource);
    if (index === componentIndex) {
      if (!candidateSelector) continue;
      const candidateOffset = selectorOffset(legacyBundle, candidateSelector, cursor);
      if (candidateOffset === -1) continue;
      cursor = candidateOffset + 1;
      start = candidateOffset;
      startSelector = candidateSelector;
      continue;
    }
    if (index < componentIndex) {
      if (!candidateSelector) continue;
      const candidateOffset = selectorOffset(legacyBundle, candidateSelector, cursor);
      if (candidateOffset === -1) continue;
      cursor = candidateOffset + 1;
      continue;
    }
    if (start === -1) {
      continue;
    }
    // A component with no selector (for example `_animations.scss`, which starts with
    // `@keyframes`) still begins a boundary. Use its first at-rule prelude so the previous
    // component cannot swallow later utilities.
    const boundary = candidateSelector ?? firstAtRuleBoundary(candidateSource);
    if (!boundary) continue;
    const boundaryOffset = selectorOffset(legacyBundle, boundary, cursor);
    if (boundaryOffset === -1) continue;
    cursor = boundaryOffset + 1;
    end = boundaryOffset;
    nextComponent = shortComponentName(candidate);
    break;
  }

  if (start === -1 || !startSelector) {
    return null;
  }
  if (end === -1) end = legacyBundle.length;

  // The boundary offset points at the next component's first matching selector, which can be a
  // partial selector from a grouped rule. Keep only complete rules so the next component cannot
  // leak classes (for example `.accordion ... .icon:first-child,`) into this component's slice.
  const slice = legacyBundle.slice(start, end);
  const lastCompleteRule = slice.lastIndexOf("}");
  const completeSlice = lastCompleteRule === -1 ? slice : slice.slice(0, lastCompleteRule + 1);

  return {
    css: `${completeSlice.trim()}\n`,
    nextComponent,
    startSelector,
  };
}

async function legacyRangeSlice(
  startSelector: string,
  endSelector: string | undefined,
  context: BundleContext,
) {
  const legacyBundle = await readFile(context.legacyPath, "utf8");
  const start = selectorOffset(legacyBundle, startSelector);
  if (start === -1) {
    throw new Error(`Legacy start selector not found: ${startSelector}`);
  }
  const end =
    endSelector === undefined
      ? legacyBundle.length
      : selectorOffset(legacyBundle, endSelector, start + 1);
  if (end === -1) {
    throw new Error(`Legacy end selector not found: ${endSelector}`);
  }

  const slice = legacyBundle.slice(start, end);
  const lastCompleteRule = slice.lastIndexOf("}");
  const completeSlice = lastCompleteRule === -1 ? slice : slice.slice(0, lastCompleteRule + 1);

  return {
    css: `${completeSlice.trim()}\n`,
    nextComponent: endSelector ?? null,
    startSelector,
  };
}

function describeLegacy(
  legacy: {
    css: string;
    nextComponent: string | null;
    startSelector: string;
  },
  context: BundleContext,
): LegacyInspection {
  return {
    classes: extractClasses(legacy.css),
    keyframes: extractKeyframes(legacy.css),
    mediaQueries: extractMediaQueries(legacy.css),
    nextComponent: legacy.nextComponent,
    path: relativeToRepository(context.legacyPath),
    properties: extractProperties(legacy.css),
    startSelector: legacy.startSelector,
  };
}

function inspectCounts(source: string): ConstructCounts {
  return {
    colorFunctions: matches(source, /\b(?:darken|lighten|lightness|rgba)\s*\(/g),
    conditionals: matches(source, /@(?:if|else)\b/g),
    extends: matches(source, /@extend\b/g),
    interpolations: matches(source, /#\{/g),
    loops: matches(source, /@(?:each|for|while)\b/g),
    mixinIncludes: matches(source, /@include\b/g),
    nestingReferences: matches(source, /&/g),
  };
}

function manualReviewFor(counts: ConstructCounts) {
  const review = [
    "Replace themeable legacy values with approved --spectra-* tokens.",
    "Confirm selector order, specificity, states, and responsive boundaries against the legacy bundle.",
    "Use computed-style and visual tests as the final parity evidence.",
  ];
  if (counts.colorFunctions > 0) {
    review.push("Preserve Sass-computed colors with explicit state, contrast, or alpha tokens.");
  }
  if (counts.mixinIncludes > 0) {
    review.push("Confirm every included mixin declaration is represented in the candidate CSS.");
  }
  if (counts.loops > 0 || counts.extends > 0 || counts.interpolations > 0) {
    review.push("Confirm generated selectors retain the complete legacy range.");
  }
  if (counts.conditionals > 0) {
    review.push(
      "Resolve Sass conditionals from the active bundle contract, including RTL when applicable.",
    );
  }
  return review;
}

// Sass interpolations such as `.#{$icon-prefix}` only resolve to a searchable selector when the
// string variable is declared in the same file. Non-literal values (mixin parameters, arithmetic)
// stay expanded so the caller reports a missing boundary instead of guessing.
function expandStringInterpolations(source: string) {
  const variables = new Map<string, string>();
  for (const match of source.matchAll(/^\s*\$([A-Za-z_][\w-]*)\s*:\s*"([^"]*)"\s*;/gm)) {
    variables.set(match[1], match[2]);
  }
  if (variables.size === 0) return source;
  return source.replace(
    /#\{\s*\$([A-Za-z_][\w-]*)\s*\}/g,
    (whole, name: string) => variables.get(name) ?? whole,
  );
}

export async function inspectComponent(
  component: string,
  options: BundleOptions = {},
): Promise<ComponentInspection> {
  const context = resolveBundle(options);
  const sourcePath = await resolveSourcePath(component);
  const source = await readFile(sourcePath, "utf8");
  const counts = inspectCounts(source);
  const legacy = await legacySlice(component, context);
  const imports = (await entryImports(context)).map(shortComponentName);
  const entryPath = relativeToRepository(context.entryPath);
  const legacyUnavailableReason = legacy
    ? null
    : imports.includes(shortComponentName(component))
      ? "No unambiguous selector boundary is available; inspect this emitted at-rule or empty slice manually."
      : `The source is not a direct component import in ${entryPath}.`;

  return {
    component,
    legacy: legacy ? describeLegacy(legacy, context) : null,
    legacyUnavailableReason,
    manualReview: manualReviewFor(counts),
    schemaVersion: 1,
    source: {
      classes: extractClasses(source),
      counts,
      localVariables: sortedUnique(
        [...source.matchAll(/^\s*\$([A-Za-z_][\w-]*)\s*:/gm)].map((match) => match[1]),
      ),
      mixinIncludes: sortedUnique(
        [...source.matchAll(/@include\s+([A-Za-z_][\w-]*)/g)].map((match) => match[1]),
      ),
      path: relativeToRepository(sourcePath),
      variableReferences: sortedUnique(
        [...source.matchAll(/\$([A-Za-z_][\w-]*)/g)].map((match) => match[1]),
      ),
    },
  };
}

async function readLegacyComponentCss(component: string, context: BundleContext) {
  const legacy = await legacySlice(component, context);
  if (!legacy) {
    throw new Error(
      `Cannot scaffold ${component}: it is not a direct component slice in ${relativeToRepository(context.entryPath)}`,
    );
  }
  return legacy.css;
}

export async function scaffoldComponent(
  component: string,
  outputDirectory?: string,
  options: BundleOptions = {},
) {
  const context = resolveBundle(options);
  const inspection = await inspectComponent(component, options);
  const legacyCss = await readLegacyComponentCss(component, context);
  const directory = path.resolve(
    repositoryRoot,
    outputDirectory ?? path.join("build/migration", component),
  );
  const inspectionPath = path.join(directory, "inspection.json");
  const legacyPath = path.join(directory, "legacy.css");
  const candidatePath = path.join(directory, "candidate.css");
  const candidateHeader = `/*\n * Migration scaffold for ${component}.\n * Generated from the checked-in legacy bundle; this is a review draft, not integration-ready CSS.\n * Replace themeable values with approved tokens and verify cascade and visual parity before copying it into src/.\n */\n`;

  await mkdir(directory, { recursive: true });
  for (const filename of [inspectionPath, legacyPath, candidatePath]) {
    try {
      await access(filename);
      throw new Error(`Migration packet already exists: ${relativeToRepository(filename)}`);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
    }
  }
  await Promise.all([
    writeFile(inspectionPath, `${JSON.stringify(inspection, null, 2)}\n`, { flag: "wx" }),
    writeFile(legacyPath, legacyCss, { flag: "wx" }),
    writeFile(candidatePath, `${candidateHeader}${legacyCss}`, { flag: "wx" }),
  ]);

  return { candidatePath, directory, inspectionPath, legacyPath };
}

function unresolvedSassConstructs(rawSource: string) {
  // Comments often quote legacy Sass (for example a `$variable` name), which is not a construct to
  // resolve. Match the same comment handling the class and property extractors use.
  const source = stripComments(rawSource);
  const constructs = new Set<string>();
  if (/\$[A-Za-z_][\w-]*/.test(source)) constructs.add("variable");
  if (/@include\b/.test(source)) constructs.add("include");
  if (/@mixin\b/.test(source)) constructs.add("mixin");
  if (/@extend\b/.test(source)) constructs.add("extend");
  if (/@(?:each|for|if|while)\b/.test(source)) constructs.add("control-directive");
  if (/#\{/.test(source)) constructs.add("interpolation");
  if (/(?:^|[{;,])\s*&(?:[.:#[>+~]|\s)/m.test(source)) constructs.add("nesting-reference");
  return sortedUnique(constructs);
}

function difference(expected: string[], actual: string[]) {
  const actualSet = new Set(actual);
  return expected.filter((value) => !actualSet.has(value));
}

function expandInsetShorthand(source: string, properties: string[]) {
  const expanded = new Set(properties);
  const stripped = stripComments(source);
  // Lightning CSS collapses the physical top/right/bottom/left longhands into the `inset`
  // shorthand. `inset` always resets all four sides, so it covers each physical longhand.
  if (/(?:^|[;{])\s*inset\s*:/.test(stripped)) {
    for (const side of ["top", "right", "bottom", "left"]) expanded.add(side);
  }
  // Lightning CSS also collapses border-*-color longhands into `border-color`.
  if (/(?:^|[;{])\s*border-color\s*:/.test(stripped)) {
    for (const side of ["top", "right", "bottom", "left"]) {
      expanded.add(`border-${side}-color`);
    }
  }
  return [...expanded];
}

export async function verifyComponent(
  component: string,
  targetPaths: string | string[],
  options: BundleOptions & { legacyStart?: string; legacyEnd?: string } = {},
): Promise<VerificationReport> {
  const context = resolveBundle(options);
  const inspection = await inspectComponent(component, options);
  const legacy = options.legacyStart
    ? describeLegacy(
        await legacyRangeSlice(options.legacyStart, options.legacyEnd, context),
        context,
      )
    : inspection.legacy;
  if (!legacy) {
    throw new Error(
      `Cannot verify ${component}: it is not a direct component slice in ${relativeToRepository(context.entryPath)}. Pass --legacy-start (and optionally --legacy-end) to verify an explicit region.`,
    );
  }

  const resolvedTargets = (Array.isArray(targetPaths) ? targetPaths : [targetPaths]).map(
    (targetPath) => path.resolve(repositoryRoot, targetPath),
  );
  const targets = await Promise.all(resolvedTargets.map((target) => readFile(target, "utf8")));
  const target = targets.join("\n");
  const normalizedParts: string[] = [];
  let syntaxError: string | null = null;
  for (const [index, resolvedTarget] of resolvedTargets.entries()) {
    try {
      normalizedParts.push(
        transform({
          code: Buffer.from(targets[index]),
          filename: resolvedTarget,
          minify: false,
        }).code.toString(),
      );
    } catch (error) {
      syntaxError ??= error instanceof Error ? error.message : String(error);
      normalizedParts.push(targets[index]);
    }
  }
  const normalizedTarget = normalizedParts.join("\n");

  const unresolvedSass = unresolvedSassConstructs(target);
  const missingClasses = difference(legacy.classes, extractClasses(target));
  const missingKeyframes = difference(legacy.keyframes, extractKeyframes(normalizedTarget));
  const missingMediaQueries = difference(legacy.mediaQueries, extractMediaQueries(target));
  const missingProperties = difference(
    legacy.properties,
    expandInsetShorthand(normalizedTarget, extractProperties(normalizedTarget)),
  );

  return {
    component,
    missingClasses,
    missingKeyframes,
    missingMediaQueries,
    missingProperties,
    ok:
      syntaxError === null &&
      unresolvedSass.length === 0 &&
      missingClasses.length === 0 &&
      missingKeyframes.length === 0 &&
      missingMediaQueries.length === 0 &&
      missingProperties.length === 0,
    syntaxError,
    targets: resolvedTargets.map((target) => relativeToRepository(target)),
    unresolvedSass,
    warnings: inspection.manualReview,
  };
}

function optionValues(args: string[], option: string) {
  const values: string[] = [];
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] !== option) continue;
    const value = args[index + 1];
    if (!value || value.startsWith("--")) {
      throw new Error(`Missing value for ${option}`);
    }
    values.push(value);
    index += 1;
  }
  return values;
}

function optionValue(args: string[], option: string) {
  const index = args.indexOf(option);
  if (index === -1) return undefined;
  const value = args[index + 1];
  if (!value || value.startsWith("--")) {
    throw new Error(`Missing value for ${option}`);
  }
  return value;
}

function usage() {
  return [
    "Usage:",
    "  pnpm migrate:css inspect <component> [--bundle base|exp|icons] [--entry <scss>] [--legacy <css>]",
    "  pnpm migrate:css scaffold <component> [--output <directory>] [--bundle base|exp|icons] [--entry <scss>] [--legacy <css>]",
    "  pnpm migrate:css verify <component> --target <css-file> [--target <css-file>...] [--legacy-start <selector>] [--legacy-end <selector>] [--bundle base|exp|icons] [--entry <scss>] [--legacy <css>]",
  ].join("\n");
}

function bundleOptions(args: string[]): BundleOptions {
  const bundle = optionValue(args, "--bundle");
  const entry = optionValue(args, "--entry");
  const legacy = optionValue(args, "--legacy");
  if (bundle !== undefined && !Object.hasOwn(bundlePresets, bundle)) {
    throw new Error(
      `Invalid bundle: ${bundle}. Expected one of ${Object.keys(bundlePresets).join(", ")}.`,
    );
  }
  return { bundle, entry, legacy } as BundleOptions;
}

async function runCli() {
  const [command, component, ...args] = process.argv.slice(2);
  if (!command || !component) {
    throw new Error(usage());
  }

  if (command === "inspect") {
    process.stdout.write(
      `${JSON.stringify(await inspectComponent(component, bundleOptions(args)), null, 2)}\n`,
    );
    return;
  }
  if (command === "scaffold") {
    const result = await scaffoldComponent(
      component,
      optionValue(args, "--output"),
      bundleOptions(args),
    );
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    return;
  }
  if (command === "verify") {
    const targets = optionValues(args, "--target");
    if (targets.length === 0) {
      throw new Error(`Missing --target\n${usage()}`);
    }
    const legacyStart = optionValue(args, "--legacy-start");
    const legacyEnd = optionValue(args, "--legacy-end");
    if (legacyEnd && !legacyStart) {
      throw new Error(`--legacy-end requires --legacy-start\n${usage()}`);
    }
    const report = await verifyComponent(component, targets, {
      ...bundleOptions(args),
      legacyStart,
      legacyEnd,
    });
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    if (!report.ok) process.exitCode = 1;
    return;
  }

  throw new Error(`Unknown command: ${command}\n${usage()}`);
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : undefined;
if (invokedPath === import.meta.url) {
  try {
    await runCli();
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}
