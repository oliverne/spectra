import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <div id="accordion-radio-1" class="accordion">
      <input id="radio-input-1" type="radio" name="accordion-radio" hidden checked />
      <label id="radio-header-1" class="accordion-header" for="radio-input-1">
        <i id="radio-icon-1" class="icon"></i>Elements
      </label>
      <div id="radio-body-1" class="accordion-body">Radio content 1</div>
    </div>
    <div id="accordion-radio-2" class="accordion">
      <input id="radio-input-2" type="radio" name="accordion-radio" hidden />
      <label id="radio-header-2" class="accordion-header" for="radio-input-2">
        <i id="radio-icon-2" class="icon"></i>Layout
      </label>
      <div id="radio-body-2" class="accordion-body">Radio content 2</div>
    </div>
    <div id="accordion-check" class="accordion">
      <input id="check-input" type="checkbox" hidden />
      <label id="check-header" class="accordion-header" for="check-input">
        <i id="check-icon" class="icon"></i>Checkbox
      </label>
      <div id="check-body" class="accordion-body">Checkbox content</div>
    </div>
    <details id="accordion-details" class="accordion">
      <summary id="details-header" class="accordion-header">
        <i id="details-icon" class="icon"></i>Details closed
      </summary>
      <div id="details-body" class="accordion-body">Details content</div>
    </details>
    <details id="accordion-details-open" class="accordion" open>
      <summary id="details-open-header" class="accordion-header">
        <i id="details-open-icon" class="icon"></i>Details open
      </summary>
      <div id="details-open-body" class="accordion-body">Open content</div>
    </details>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; display: grid; gap: 8px; padding: 12px; width: 640px; }
  #fixture .icon { background: rgb(87 85 217 / 20%); display: inline-block; height: 12px; width: 12px; }
  .accordion-body { background: rgb(0 0 0 / 4%); }
`;

const accordionSelectors = [
  "#radio-header-1",
  "#radio-icon-1",
  "#radio-body-1",
  "#radio-header-2",
  "#radio-icon-2",
  "#radio-body-2",
  "#check-header",
  "#check-icon",
  "#check-body",
  "#details-header",
  "#details-icon",
  "#details-body",
  "#details-open-header",
  "#details-open-icon",
  "#details-open-body",
];

const styleProperties = [
  "display",
  "marginBottom",
  "maxHeight",
  "overflow",
  "padding",
  "transform",
  "transitionDuration",
  "transitionProperty",
];

let legacyCss: string;
let spectraCss: string;

test.beforeAll(async () => {
  [legacyCss, spectraCss] = await Promise.all([
    readFile("tests/fixtures/legacy/spectre.css", "utf8"),
    readFile("dist/spectra.css", "utf8"),
  ]);
});

async function render(page: Page, css: string, additionalCss = "") {
  await page.setContent(`<style>${css}\n${fixtureCss}\n${additionalCss}</style>${fixture}`);
}

async function accordionStyles(page: Page) {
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
    { targets: accordionSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser) {
  const context = await browser.newContext({ viewport: { width: 960, height: 900 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy accordion computed styles and representative pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser);

  expect(await accordionStyles(spectra)).toEqual(await accordionStyles(legacy));

  const [legacyScreenshot, spectraScreenshot] = await Promise.all([
    legacy.locator("#fixture").screenshot(),
    spectra.locator("#fixture").screenshot(),
  ]);
  expect(spectraScreenshot).toEqual(legacyScreenshot);
  await context.close();
});

test("keeps legacy checked, toggle, and details behavior", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#radio-header-1")).toHaveCSS("display", "block");
  await expect(page.locator("#radio-header-1")).toHaveCSS("padding", "4px 8px");
  await expect(page.locator("#radio-icon-1")).toHaveCSS("transition-property", "transform");
  await expect(page.locator("#radio-icon-1")).toHaveCSS("transition-duration", "0.25s");
  await expect(page.locator("#radio-icon-1")).toHaveCSS("transform", /matrix\(0, 1, -1, 0, 0, 0\)/);
  await expect(page.locator("#radio-body-1")).toHaveCSS("margin-bottom", "8px");
  await expect(page.locator("#radio-body-1")).toHaveCSS("overflow", "hidden");
  await expect(page.locator("#radio-body-1")).toHaveCSS("max-height", "1000px");
  await expect(page.locator("#radio-body-1")).toHaveCSS("transition-property", "max-height");
  await expect(page.locator("#radio-body-1")).toHaveCSS("transition-duration", "0.25s");

  await expect(page.locator("#radio-icon-2")).toHaveCSS("transform", "none");
  await expect(page.locator("#radio-body-2")).toHaveCSS("max-height", "0px");

  await page.locator("#radio-header-2").click();
  await expect(page.locator("#radio-body-2")).toHaveCSS("max-height", "1000px");
  await expect(page.locator("#radio-icon-2")).toHaveCSS("transform", /matrix\(0, 1, -1, 0, 0, 0\)/);
  await expect(page.locator("#radio-body-1")).toHaveCSS("max-height", "0px");
  await expect(page.locator("#radio-icon-1")).toHaveCSS("transform", "none");

  await expect(page.locator("#check-body")).toHaveCSS("max-height", "0px");
  await page.locator("#check-header").click();
  await expect(page.locator("#check-body")).toHaveCSS("max-height", "1000px");
  await expect(page.locator("#check-icon")).toHaveCSS("transform", /matrix\(0, 1, -1, 0, 0, 0\)/);
  await page.locator("#check-header").click();
  await expect(page.locator("#check-body")).toHaveCSS("max-height", "0px");
  await expect(page.locator("#check-icon")).toHaveCSS("transform", "none");

  await expect(page.locator("#details-body")).toHaveCSS("max-height", "0px");
  await expect(page.locator("#details-icon")).toHaveCSS("transform", "none");
  await page.locator("#details-header").click();
  await expect(page.locator("#details-body")).toHaveCSS("max-height", "1000px");
  await expect(page.locator("#details-icon")).toHaveCSS("transform", /matrix\(0, 1, -1, 0, 0, 0\)/);
  await page.locator("#details-header").click();
  expect(
    await page.locator("#accordion-details").evaluate((element) => element.hasAttribute("open")),
  ).toBe(false);

  await expect(page.locator("#details-open-body")).toHaveCSS("max-height", "1000px");
  await expect(page.locator("#details-open-icon")).toHaveCSS(
    "transform",
    /matrix\(0, 1, -1, 0, 0, 0\)/,
  );
});

test("supports global and nested accordion spacing overrides", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-space-1: 5px;
        --spectra-space-2: 9px;
      }
      .theme-a {
        --spectra-space-1: 15px;
        --spectra-space-2: 25px;
      }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <div id="global" class="accordion">
        <input id="global-input" type="checkbox" hidden checked />
        <label id="global-header" class="accordion-header" for="global-input"><i class="icon"></i>Global</label>
        <div id="global-body" class="accordion-body">Global content</div>
      </div>
      <div class="theme-a">
        <div id="a" class="accordion">
          <input id="a-input" type="checkbox" hidden checked />
          <label id="a-header" class="accordion-header" for="a-input"><i class="icon"></i>Theme A</label>
          <div id="a-body" class="accordion-body">Theme A content</div>
        </div>
      </div>
      <div id="after" class="accordion">
        <input id="after-input" type="checkbox" hidden />
        <label id="after-header" class="accordion-header" for="after-input">After</label>
        <div id="after-body" class="accordion-body">After content</div>
      </div>
    `;
  });

  await expect(page.locator("#global-header")).toHaveCSS("padding", "5px 9px");
  await expect(page.locator("#global-body")).toHaveCSS("margin-bottom", "9px");
  await expect(page.locator("#global-body")).toHaveCSS("max-height", "1000px");

  await expect(page.locator("#a-header")).toHaveCSS("padding", "15px 25px");
  await expect(page.locator("#a-body")).toHaveCSS("margin-bottom", "25px");

  await expect(page.locator("#after-header")).toHaveCSS("padding", "5px 9px");
  await expect(page.locator("#after-body")).toHaveCSS("margin-bottom", "9px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .accordion .accordion-header { padding: 1px 2px; }
      .accordion .accordion-body { background: rgb(7 8 9); margin-bottom: 3px; }
      .accordion input:checked ~ .accordion-body,
      .accordion[open] .accordion-body { max-height: 3rem; }
      .accordion input:checked ~ .accordion-header > .icon:first-child,
      .accordion[open] .accordion-header > .icon:first-child { transform: rotate(180deg); }
    `,
  );

  await expect(page.locator("#radio-header-1")).toHaveCSS("padding", "1px 2px");
  await expect(page.locator("#radio-body-1")).toHaveCSS("margin-bottom", "3px");
  await expect(page.locator("#radio-body-1")).toHaveCSS("background-color", "rgb(7, 8, 9)");
  await expect(page.locator("#radio-body-1")).toHaveCSS("max-height", "60px");
  await expect(page.locator("#radio-icon-1")).toHaveCSS(
    "transform",
    /matrix\(-1, 0, 0, -1, 0, 0\)/,
  );
});
