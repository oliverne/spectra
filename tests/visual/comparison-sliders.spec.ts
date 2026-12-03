import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <div id="cs" class="comparison-slider">
      <figure id="cs-before" class="comparison-before">
        <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='180'%3E%3Crect width='320' height='180' fill='%235755d9'/%3E%3C/svg%3E" alt="Before">
        <div id="cs-before-label" class="comparison-label">Before</div>
      </figure>
      <figure id="cs-after" class="comparison-after">
        <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='180'%3E%3Crect width='320' height='180' fill='%2332b643'/%3E%3C/svg%3E" alt="After">
        <div id="cs-after-label" class="comparison-label">After</div>
        <textarea id="cs-resizer" class="comparison-resizer" readonly></textarea>
      </figure>
    </div>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; padding: 12px; width: 400px; }
  #cs { height: 180px; width: 320px; }
`;

const sliderSelectors = [
  "#cs",
  "#cs-before",
  "#cs-before-label",
  "#cs-after",
  "#cs-after-label",
  "#cs-resizer",
];

const styleProperties = [
  "animationDuration",
  "animationName",
  "backgroundColor",
  "bottom",
  "color",
  "cursor",
  "height",
  "left",
  "maxWidth",
  "minWidth",
  "opacity",
  "overflow",
  "padding",
  "position",
  "resize",
  "right",
  "top",
  "width",
  "zIndex",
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

async function comparisonStyles(page: Page) {
  return page.evaluate(
    ({ targets, properties }) => {
      for (const animation of document.getAnimations()) {
        animation.finish();
      }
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
    { targets: sliderSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser, legacyCss: string[], spectraCss: string[]) {
  const context = await browser.newContext({ viewport: { width: 640, height: 480 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy comparison-slider computed styles and pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(
    browser,
    [legacyBase, legacyBundle],
    [spectraBase, spectraBundle],
  );

  expect(await comparisonStyles(spectra)).toEqual(await comparisonStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot({ animations: "disabled" })).toEqual(
    await legacy.locator("#fixture").screenshot({ animations: "disabled" }),
  );
  await context.close();
});

test("renders the experimentals bundle standalone like the legacy bundle", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser, [legacyBundle], [spectraBundle]);

  expect(await comparisonStyles(spectra)).toEqual(await comparisonStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot({ animations: "disabled" })).toEqual(
    await legacy.locator("#fixture").screenshot({ animations: "disabled" }),
  );
  await context.close();
});

test("keeps resizer keyframe, dimensions, and label positions", async ({ page }) => {
  await render(page, [spectraBase, spectraBundle]);

  await expect(page.locator("#cs-resizer")).toHaveCSS("animation-name", "first-run");
  await expect(page.locator("#cs-resizer")).toHaveCSS("animation-duration", "1.5s");
  await expect(page.locator("#cs-resizer")).toHaveCSS("cursor", "ew-resize");
  await expect(page.locator("#cs-resizer")).toHaveCSS("height", "16px");
  await expect(page.locator("#cs-resizer")).toHaveCSS("min-width", "16px");
  await expect(page.locator("#cs-resizer")).toHaveCSS("resize", "horizontal");

  await page.evaluate(() => {
    for (const animation of document.getAnimations()) {
      animation.finish();
    }
  });
  const resizerWidth = await page
    .locator("#cs-resizer")
    .evaluate((el) => Number.parseFloat(getComputedStyle(el).width));
  expect(resizerWidth).toBeGreaterThanOrEqual(16);
  expect(resizerWidth).toBeLessThanOrEqual(18);

  await expect(page.locator("#cs-before-label")).toHaveCSS("right", "16px");
  await expect(page.locator("#cs-before-label")).toHaveCSS("bottom", "16px");
  await expect(page.locator("#cs-after-label")).toHaveCSS("left", "16px");
  await expect(page.locator("#cs-after-label")).toHaveCSS("bottom", "16px");
  await expect(page.locator("#cs-before-label")).toHaveCSS(
    "background-color",
    "rgba(48, 55, 66, 0.5)",
  );
});

test("binds comparison-slider colors and spacing to global and nested tokens", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      :root {
        --spectra-color-backdrop-dark: rgb(1 2 3 / 50%);
        --spectra-color-on-accent: rgb(4 5 6);
        --spectra-space-4: 20px;
      }
      .theme-a {
        --spectra-color-backdrop-dark: rgb(10 11 12 / 75%);
        --spectra-color-on-accent: rgb(13 14 15);
        --spectra-space-4: 24px;
      }
    `,
  );

  await expect(page.locator("#cs-before-label")).toHaveCSS(
    "background-color",
    "rgba(1, 2, 3, 0.5)",
  );
  await expect(page.locator("#cs-before-label")).toHaveCSS("color", "rgb(4, 5, 6)");
  await expect(page.locator("#cs-before-label")).toHaveCSS("right", "20px");
  await expect(page.locator("#cs-after-label")).toHaveCSS("left", "20px");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      `<div class="theme-a">
        <div class="comparison-slider" style="height: 120px;">
          <figure class="comparison-before">
            <div id="a-before-label" class="comparison-label">Before</div>
          </figure>
          <figure class="comparison-after">
            <div id="a-after-label" class="comparison-label">After</div>
          </figure>
        </div>
      </div>`,
    );
  });

  await expect(page.locator("#a-before-label")).toHaveCSS(
    "background-color",
    "rgba(10, 11, 12, 0.75)",
  );
  await expect(page.locator("#a-before-label")).toHaveCSS("color", "rgb(13, 14, 15)");
  await expect(page.locator("#a-before-label")).toHaveCSS("right", "24px");
  await expect(page.locator("#a-after-label")).toHaveCSS("left", "24px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      .comparison-slider .comparison-label { background: rgb(20 30 40); }
      .comparison-slider .comparison-before .comparison-label { right: 32px; }
      .comparison-slider .comparison-after .comparison-label { left: 36px; }
    `,
  );

  await expect(page.locator("#cs-before-label")).toHaveCSS("background-color", "rgb(20, 30, 40)");
  await expect(page.locator("#cs-before-label")).toHaveCSS("right", "32px");
  await expect(page.locator("#cs-after-label")).toHaveCSS("left", "36px");
});
