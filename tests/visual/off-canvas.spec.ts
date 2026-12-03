import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <div id="oc" class="off-canvas off-canvas-sidebar-show">
      <a id="oc-toggle" class="off-canvas-toggle btn btn-primary btn-action" href="#oc-sidebar">Menu</a>
      <div id="oc-sidebar" class="off-canvas-sidebar">Sidebar</div>
      <a id="oc-overlay" class="off-canvas-overlay" href="#close"></a>
      <div id="oc-content" class="off-canvas-content">Content</div>
    </div>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; height: 240px; padding: 0; width: 100%; }
`;

const offCanvasSelectors = ["#oc", "#oc-toggle", "#oc-sidebar", "#oc-overlay", "#oc-content"];

const styleProperties = [
  "backgroundColor",
  "display",
  "flex",
  "height",
  "left",
  "minWidth",
  "padding",
  "position",
  "top",
  "transform",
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

async function offCanvasStyles(page: Page) {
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
    { targets: offCanvasSelectors, properties: styleProperties },
  );
}

async function withTwoPages(
  browser: Browser,
  legacyCss: string[],
  spectraCss: string[],
  viewport = { width: 800, height: 400 },
) {
  const context = await browser.newContext({ viewport });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy off-canvas computed styles and pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(
    browser,
    [legacyBase, legacyBundle],
    [spectraBase, spectraBundle],
  );

  expect(await offCanvasStyles(spectra)).toEqual(await offCanvasStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot({ animations: "disabled" })).toEqual(
    await legacy.locator("#fixture").screenshot({ animations: "disabled" }),
  );
  await context.close();
});

test("renders the experimentals bundle standalone like the legacy bundle", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser, [legacyBundle], [spectraBundle]);

  expect(await offCanvasStyles(spectra)).toEqual(await offCanvasStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot({ animations: "disabled" })).toEqual(
    await legacy.locator("#fixture").screenshot({ animations: "disabled" }),
  );
  await context.close();
});

test("opens via .active and switches layout at the 960px breakpoint", async ({ page }) => {
  await page.setViewportSize({ width: 959, height: 400 });
  await render(page, [spectraBase, spectraBundle]);

  await expect(page.locator("#oc-toggle")).toHaveCSS("display", "block");
  await expect(page.locator("#oc-toggle")).toHaveCSS("left", "8px");
  await expect(page.locator("#oc-sidebar")).toHaveCSS("position", "fixed");
  await expect(page.locator("#oc-sidebar")).toHaveCSS("transform", "matrix(1, 0, 0, 1, -200, 0)");
  await expect(page.locator("#oc-overlay")).toHaveCSS("display", "none");

  await page.locator("#oc-sidebar").evaluate((el) => el.classList.add("active"));
  await expect(page.locator("#oc-sidebar")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
  await expect(page.locator("#oc-overlay")).toHaveCSS("display", "block");
  await expect(page.locator("#oc-overlay")).toHaveCSS("background-color", "rgba(48, 55, 66, 0.1)");
  await expect(page.locator("#oc-overlay")).toHaveCSS("z-index", "100");

  await page.setViewportSize({ width: 960, height: 400 });
  await expect(page.locator("#oc-toggle")).toHaveCSS("display", "none");
  await expect(page.locator("#oc-sidebar")).toHaveCSS("position", "relative");
  await expect(page.locator("#oc-sidebar")).toHaveCSS("transform", "none");
  await expect(page.locator("#oc-overlay")).toHaveCSS("display", "none");
});

test("binds off-canvas colors and spacing to global and nested tokens", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 400 });
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      :root {
        --spectra-color-background-subtle: rgb(1 2 3);
        --spectra-color-backdrop-dark-soft: rgb(4 5 6 / 30%);
        --spectra-space-2: 14px;
      }
      .theme-a {
        --spectra-color-background-subtle: rgb(10 11 12);
        --spectra-color-backdrop-dark-soft: rgb(13 14 15 / 50%);
        --spectra-space-2: 20px;
      }
    `,
  );

  await expect(page.locator("#oc-toggle")).toHaveCSS("left", "14px");
  await expect(page.locator("#oc-sidebar")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await page.locator("#oc-sidebar").evaluate((el) => el.classList.add("active"));
  await expect(page.locator("#oc-overlay")).toHaveCSS("background-color", "rgba(4, 5, 6, 0.3)");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      `<div class="theme-a">
        <div class="off-canvas">
          <a id="a-toggle" class="off-canvas-toggle" href="#a-sidebar">M</a>
          <div id="a-sidebar" class="off-canvas-sidebar active">S</div>
          <a id="a-overlay" class="off-canvas-overlay" href="#close"></a>
        </div>
      </div>`,
    );
  });

  await expect(page.locator("#a-toggle")).toHaveCSS("left", "20px");
  await expect(page.locator("#a-sidebar")).toHaveCSS("background-color", "rgb(10, 11, 12)");
  await expect(page.locator("#a-overlay")).toHaveCSS("background-color", "rgba(13, 14, 15, 0.5)");
});

test("preserves a later external override", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 400 });
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      .off-canvas .off-canvas-sidebar { min-width: 15rem; }
      .off-canvas .off-canvas-toggle { left: 24px; }
    `,
  );

  await expect(page.locator("#oc-sidebar")).toHaveCSS("min-width", "300px");
  await expect(page.locator("#oc-toggle")).toHaveCSS("left", "24px");
});
