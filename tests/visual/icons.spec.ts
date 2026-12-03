import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const navigationIcons = [
  "icon-arrow-down",
  "icon-arrow-left",
  "icon-arrow-right",
  "icon-arrow-up",
  "icon-downward",
  "icon-back",
  "icon-forward",
  "icon-upward",
  "icon-caret",
  "icon-menu",
  "icon-apps",
];

const actionIcons = [
  "icon-resize-horiz",
  "icon-resize-vert",
  "icon-more-horiz",
  "icon-more-vert",
  "icon-plus",
  "icon-minus",
  "icon-cross",
  "icon-check",
  "icon-stop",
  "icon-shutdown",
  "icon-refresh",
  "icon-search",
  "icon-edit",
  "icon-delete",
  "icon-share",
  "icon-flag",
  "icon-bookmark",
  "icon-download",
  "icon-upload",
  "icon-copy",
];

const objectIcons = [
  "icon-time",
  "icon-mail",
  "icon-people",
  "icon-message",
  "icon-photo",
  "icon-link",
  "icon-location",
  "icon-emoji",
];

const allGlyphs = [...navigationIcons, ...actionIcons, ...objectIcons];

const fixture = `
  <div id="fixture">
    <div id="icon-sizes" class="row">
      <i id="icon-base" class="icon icon-arrow-right"></i>
      <i id="icon-2x" class="icon icon-2x icon-arrow-right"></i>
      <i id="icon-3x" class="icon icon-3x icon-arrow-right"></i>
      <i id="icon-4x" class="icon icon-4x icon-arrow-right"></i>
    </div>
    <div id="icon-integrations" class="row">
      <div class="accordion"><i id="int-accordion" class="icon icon-arrow-down"></i></div>
      <button type="button" class="btn"><i id="int-btn" class="icon icon-menu"></i></button>
      <div class="toast"><i id="int-toast" class="icon icon-caret"></i></div>
      <ul class="menu"><li class="menu-item"><i id="int-menu" class="icon icon-forward"></i></li></ul>
      <button type="button" class="btn btn-lg"><i id="int-btn-lg" class="icon icon-apps"></i></button>
    </div>
    <div id="icon-glyphs" class="row">
      ${allGlyphs.map((name) => `<i id="g-${name}" class="icon ${name}"></i>`).join("")}
    </div>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; color: #3b4351; display: grid; gap: 12px; padding: 12px; width: 480px; }
  .row { align-items: center; display: flex; flex-wrap: wrap; gap: 12px; }
`;

const iconSelectors = [
  "#icon-base",
  "#icon-2x",
  "#icon-3x",
  "#icon-4x",
  "#int-accordion",
  "#int-btn",
  "#int-toast",
  "#int-menu",
  "#int-btn-lg",
  ...allGlyphs.map((name) => `#g-${name}`),
];

const styleProperties = [
  "boxSizing",
  "display",
  "fontSize",
  "height",
  "position",
  "textIndent",
  "verticalAlign",
  "width",
];

const pseudoProperties = [
  "backgroundColor",
  "borderBottomWidth",
  "borderLeftWidth",
  "borderRadius",
  "borderRightWidth",
  "borderTopWidth",
  "boxShadow",
  "height",
  "transform",
  "width",
];

let legacyBase: string;
let legacyIcons: string;
let spectraBase: string;
let spectraIcons: string;

test.beforeAll(async () => {
  [legacyBase, legacyIcons, spectraBase, spectraIcons] = await Promise.all([
    readFile("tests/fixtures/legacy/spectre.css", "utf8"),
    readFile("tests/fixtures/legacy/spectre-icons.css", "utf8"),
    readFile("dist/spectra.css", "utf8"),
    readFile("dist/spectra-icons.css", "utf8"),
  ]);
});

async function render(page: Page, css: string[], additionalCss = "") {
  await page.setContent(
    `<style>${css.join("\n")}\n${fixtureCss}\n${additionalCss}</style>${fixture}`,
  );
}

async function iconStyles(page: Page) {
  return page.evaluate(
    ({ targets, properties, pseudoProps }) => {
      const snapshot: Record<string, Record<string, string>> = {};
      for (const selector of targets) {
        const element = document.querySelector(selector);
        if (!element) {
          snapshot[selector] = { missing: "true" };
          continue;
        }
        const style = getComputedStyle(element);
        const before = getComputedStyle(element, "::before");
        const after = getComputedStyle(element, "::after");
        snapshot[selector] = {
          ...Object.fromEntries(properties.map((p) => [p, style[p as never] as string])),
          ...Object.fromEntries(
            pseudoProps.map((p) => [`before.${p}`, before[p as never] as string]),
          ),
          ...Object.fromEntries(
            pseudoProps.map((p) => [`after.${p}`, after[p as never] as string]),
          ),
        };
      }
      return snapshot;
    },
    { targets: iconSelectors, properties: styleProperties, pseudoProps: pseudoProperties },
  );
}

async function withTwoPages(browser: Browser, legacyCss: string[], spectraCss: string[]) {
  const context = await browser.newContext({ viewport: { width: 640, height: 480 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy icons computed styles and pixels with base", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(
    browser,
    [legacyBase, legacyIcons],
    [spectraBase, spectraIcons],
  );

  expect(await iconStyles(spectra)).toEqual(await iconStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("renders icons standalone without base bundle", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser, [legacyIcons], [spectraIcons]);

  expect(await iconStyles(spectra)).toEqual(await iconStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("keeps icon sizes and component integrations", async ({ page }) => {
  await render(page, [spectraBase, spectraIcons]);

  await expect(page.locator("#icon-base")).toHaveCSS("font-size", "16px");
  await expect(page.locator("#icon-2x")).toHaveCSS("font-size", "32px");
  await expect(page.locator("#icon-3x")).toHaveCSS("font-size", "48px");
  await expect(page.locator("#icon-4x")).toHaveCSS("font-size", "64px");

  await expect(page.locator("#int-accordion")).toHaveCSS("vertical-align", "-10%");
  await expect(page.locator("#int-btn")).toHaveCSS("vertical-align", "-10%");
  await expect(page.locator("#int-toast")).toHaveCSS("vertical-align", "-10%");
  await expect(page.locator("#int-menu")).toHaveCSS("vertical-align", "-10%");
  await expect(page.locator("#int-btn-lg")).toHaveCSS("vertical-align", "-15%");
});

test("binds icon border width to global and nested --spectra-border-width-lg", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraIcons],
    `
      :root {
        --spectra-border-width-lg: 4px;
      }
      .theme-a {
        --spectra-border-width-lg: 6px;
      }
    `,
  );

  const rootWidth = await page
    .locator("#g-icon-arrow-right")
    .evaluate((el) => getComputedStyle(el, "::before").borderTopWidth);
  expect(rootWidth).toBe("4px");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      `<div class="theme-a"><i id="a-icon" class="icon icon-arrow-right"></i></div>`,
    );
  });

  const nestedWidth = await page
    .locator("#a-icon")
    .evaluate((el) => getComputedStyle(el, "::before").borderTopWidth);
  expect(nestedWidth).toBe("6px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraIcons],
    `
      .icon.icon-2x { font-size: 40px; }
      .btn-lg .icon { vertical-align: -20%; }
    `,
  );

  await expect(page.locator("#icon-2x")).toHaveCSS("font-size", "40px");
  await expect(page.locator("#int-btn-lg")).toHaveCSS("vertical-align", "-20%");
});
