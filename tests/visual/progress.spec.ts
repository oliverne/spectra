import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <progress id="p-det" class="progress" value="40" max="100"></progress>
    <progress id="p-ind" class="progress" max="100"></progress>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; display: grid; gap: 12px; padding: 12px; width: 320px; }
`;

const progressSelectors = ["#p-det", "#p-ind"];

const styleProperties = [
  "animationDuration",
  "animationIterationCount",
  "animationName",
  "appearance",
  "backgroundColor",
  "borderBottomWidth",
  "borderRadius",
  "color",
  "height",
  "position",
  "width",
];

let legacyBase: string;
let legacyBundle: string;
let spectraBase: string;
let spectraBundle: string;

test.beforeAll(async () => {
  [legacyBase, legacyBundle, spectraBase, spectraBundle] = await Promise.all([
    readFile("tests/fixtures/legacy/spectre.css", "utf8"),
    readFile("tests/fixtures/legacy/spectre-exp.css", "utf8"),
    readFile("dist/spectra.css", "utf8"),
    readFile("dist/spectra-exp.css", "utf8"),
  ]);
});

async function render(page: Page, css: string[], additionalCss = "") {
  await page.setContent(
    `<style>${css.join("\n")}\n${fixtureCss}\n${additionalCss}</style>${fixture}`,
  );
}

async function progressStyles(page: Page) {
  return page.evaluate(
    ({ targets, properties }) => {
      const snapshot: Record<string, Record<string, string>> = {};
      for (const selector of targets) {
        const element = document.querySelector(selector);
        if (!element) {
          snapshot[selector] = { missing: "true" };
          continue;
        }
        const style = getComputedStyle(element);
        snapshot[selector] = Object.fromEntries(
          properties.map((property) => [property, style[property as never] as string]),
        );
      }
      return snapshot;
    },
    { targets: progressSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser, legacyCss: string[], spectraCss: string[]) {
  const context = await browser.newContext({ viewport: { width: 480, height: 320 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy progress computed styles and pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(
    browser,
    [legacyBase, legacyBundle],
    [spectraBase, spectraBundle],
  );

  expect(await progressStyles(spectra)).toEqual(await progressStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot({ animations: "disabled" })).toEqual(
    await legacy.locator("#fixture").screenshot({ animations: "disabled" }),
  );
  await context.close();
});

test("renders the experimentals bundle standalone like the legacy bundle", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser, [legacyBundle], [spectraBundle]);

  expect(await progressStyles(spectra)).toEqual(await progressStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot({ animations: "disabled" })).toEqual(
    await legacy.locator("#fixture").screenshot({ animations: "disabled" }),
  );
  await context.close();
});

test("keeps determinate and indeterminate animation state", async ({ page }) => {
  await render(page, [spectraBase, spectraBundle]);

  await expect(page.locator("#p-det")).toHaveCSS("appearance", "none");
  await expect(page.locator("#p-det")).toHaveCSS("background-color", "rgb(238, 240, 243)");
  await expect(page.locator("#p-det")).toHaveCSS("color", "rgb(87, 85, 217)");
  await expect(page.locator("#p-det")).toHaveCSS("height", "4px");
  await expect(page.locator("#p-det")).toHaveCSS("animation-name", "none");

  await expect(page.locator("#p-ind")).toHaveCSS("animation-name", "progress-indeterminate");
  await expect(page.locator("#p-ind")).toHaveCSS("animation-duration", "1.5s");
  await expect(page.locator("#p-ind")).toHaveCSS("animation-iteration-count", "infinite");
});

test("binds progress colors and spacing to global and nested tokens", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      :root {
        --spectra-color-background-muted: rgb(1 2 3);
        --spectra-color-primary: rgb(4 5 6);
        --spectra-space-1: 10px;
      }
      .theme-a {
        --spectra-color-background-muted: rgb(10 11 12);
        --spectra-color-primary: rgb(13 14 15);
        --spectra-space-1: 14px;
      }
    `,
  );

  await expect(page.locator("#p-det")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#p-det")).toHaveCSS("color", "rgb(4, 5, 6)");
  await expect(page.locator("#p-det")).toHaveCSS("height", "10px");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      `<div class="theme-a"><progress id="a-progress" class="progress" value="50" max="100"></progress></div>`,
    );
  });

  await expect(page.locator("#a-progress")).toHaveCSS("background-color", "rgb(10, 11, 12)");
  await expect(page.locator("#a-progress")).toHaveCSS("color", "rgb(13, 14, 15)");
  await expect(page.locator("#a-progress")).toHaveCSS("height", "14px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      .progress { background: rgb(20 30 40); height: 12px; }
    `,
  );

  await expect(page.locator("#p-det")).toHaveCSS("background-color", "rgb(20, 30, 40)");
  await expect(page.locator("#p-det")).toHaveCSS("height", "12px");
});
