import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <meter id="m-opt" class="meter" value="80" min="0" max="100" low="30" high="70" optimum="90"></meter>
    <meter id="m-sub" class="meter" value="50" min="0" max="100" low="30" high="70" optimum="90"></meter>
    <meter id="m-bad" class="meter" value="15" min="0" max="100" low="30" high="70" optimum="90"></meter>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; display: grid; gap: 12px; padding: 12px; width: 320px; }
`;

const meterSelectors = ["#m-opt", "#m-sub", "#m-bad"];

const styleProperties = [
  "appearance",
  "backgroundColor",
  "borderBottomWidth",
  "borderRadius",
  "display",
  "height",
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

async function meterStyles(page: Page) {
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
    { targets: meterSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser, legacyCss: string[], spectraCss: string[]) {
  const context = await browser.newContext({ viewport: { width: 480, height: 320 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy meter computed styles and pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(
    browser,
    [legacyBase, legacyBundle],
    [spectraBase, spectraBundle],
  );

  expect(await meterStyles(spectra)).toEqual(await meterStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("renders the experimentals bundle standalone like the legacy bundle", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser, [legacyBundle], [spectraBundle]);

  expect(await meterStyles(spectra)).toEqual(await meterStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("keeps meter dimensions, appearance, and radius", async ({ page }) => {
  await render(page, [spectraBase, spectraBundle]);

  await expect(page.locator("#m-opt")).toHaveCSS("appearance", "none");
  await expect(page.locator("#m-opt")).toHaveCSS("background-color", "rgb(247, 248, 249)");
  await expect(page.locator("#m-opt")).toHaveCSS("border-radius", "2px");
  await expect(page.locator("#m-opt")).toHaveCSS("display", "block");
  await expect(page.locator("#m-opt")).toHaveCSS("height", "16px");
});

test("binds meter surface and spacing to global and nested tokens", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      :root {
        --spectra-color-background-subtle: rgb(1 2 3);
        --spectra-border-radius: 6px;
        --spectra-space-4: 24px;
      }
      .theme-a {
        --spectra-color-background-subtle: rgb(10 11 12);
        --spectra-border-radius: 10px;
        --spectra-space-4: 32px;
      }
    `,
  );

  await expect(page.locator("#m-opt")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#m-opt")).toHaveCSS("border-radius", "6px");
  await expect(page.locator("#m-opt")).toHaveCSS("height", "24px");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      `<div class="theme-a"><meter id="a-meter" class="meter" value="50" max="100"></meter></div>`,
    );
  });

  await expect(page.locator("#a-meter")).toHaveCSS("background-color", "rgb(10, 11, 12)");
  await expect(page.locator("#a-meter")).toHaveCSS("border-radius", "10px");
  await expect(page.locator("#a-meter")).toHaveCSS("height", "32px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      .meter { background: rgb(20 30 40); height: 22px; }
    `,
  );

  await expect(page.locator("#m-opt")).toHaveCSS("background-color", "rgb(20, 30, 40)");
  await expect(page.locator("#m-opt")).toHaveCSS("height", "22px");
});
