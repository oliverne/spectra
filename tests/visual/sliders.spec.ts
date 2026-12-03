import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <input id="s-default" class="slider" type="range" min="0" max="100" value="50">
    <input id="s-tooltip" class="slider tooltip" type="range" min="0" max="100" value="42">
    <input id="s-disabled" class="slider" type="range" min="0" max="100" value="25" disabled>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; display: grid; gap: 24px; padding: 36px 16px 16px; width: 320px; }
`;

const sliderSelectors = ["#s-default", "#s-tooltip", "#s-disabled"];

const styleProperties = [
  "appearance",
  "backgroundColor",
  "boxShadow",
  "display",
  "height",
  "outlineStyle",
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

async function sliderStyles(page: Page) {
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
    { targets: sliderSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser, legacyCss: string[], spectraCss: string[]) {
  const context = await browser.newContext({ viewport: { width: 480, height: 320 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy slider computed styles and pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(
    browser,
    [legacyBase, legacyBundle],
    [spectraBase, spectraBundle],
  );

  expect(await sliderStyles(spectra)).toEqual(await sliderStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("renders the experimentals bundle standalone like the legacy bundle", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser, [legacyBundle], [spectraBundle]);

  expect(await sliderStyles(spectra)).toEqual(await sliderStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("keeps focus ring, height, and tooltip attr(value) content", async ({ page }) => {
  await render(page, [spectraBase, spectraBundle]);

  await expect(page.locator("#s-default")).toHaveCSS("appearance", "none");
  await expect(page.locator("#s-default")).toHaveCSS("height", "24px");

  await page.locator("#s-default").focus();
  await expect(page.locator("#s-default")).toHaveCSS(
    "box-shadow",
    "rgba(87, 85, 217, 0.2) 0px 0px 0px 2px",
  );
  await expect(page.locator("#s-default")).toHaveCSS("outline-style", "none");

  const tooltipContent = await page
    .locator("#s-tooltip")
    .evaluate((el) => getComputedStyle(el, "::after").content);
  expect(tooltipContent).toBe('"42"');
});

test("binds slider focus ring and height to global and nested tokens", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      :root {
        --spectra-color-focus-ring: rgb(1 2 3 / 40%);
        --spectra-space-3: 18px;
      }
      .theme-a {
        --spectra-color-focus-ring: rgb(7 8 9 / 60%);
        --spectra-space-3: 28px;
      }
    `,
  );

  await page.locator("#s-default").focus();
  await expect(page.locator("#s-default")).toHaveCSS(
    "box-shadow",
    "rgba(1, 2, 3, 0.4) 0px 0px 0px 2px",
  );
  await expect(page.locator("#s-default")).toHaveCSS("height", "36px");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      `<div class="theme-a"><input id="a-slider" class="slider" type="range" min="0" max="100" value="50"></div>`,
    );
  });

  await page.locator("#a-slider").focus();
  await expect(page.locator("#a-slider")).toHaveCSS(
    "box-shadow",
    "rgba(7, 8, 9, 0.6) 0px 0px 0px 2px",
  );
  await expect(page.locator("#a-slider")).toHaveCSS("height", "56px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      .slider { height: 30px; }
      .slider:focus { box-shadow: 0 0 0 4px rgb(20 30 40); }
    `,
  );

  await expect(page.locator("#s-default")).toHaveCSS("height", "30px");
  await page.locator("#s-default").focus();
  await expect(page.locator("#s-default")).toHaveCSS(
    "box-shadow",
    "rgb(20, 30, 40) 0px 0px 0px 4px",
  );
});
