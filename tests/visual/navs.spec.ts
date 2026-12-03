import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <ul id="nav" class="nav">
      <li id="nav-item-1" class="nav-item"><a id="nav-link-1" href="#nav">Elements</a></li>
      <li id="nav-item-active" class="nav-item active">
        <a id="nav-link-active" href="#nav">Layout</a>
        <ul id="nav-nested" class="nav">
          <li id="nested-item" class="nav-item"><a id="nested-link" href="#nav">Flexbox grid</a></li>
        </ul>
      </li>
      <li id="nav-item-3" class="nav-item"><a id="nav-link-3" href="#nav">Utilities</a></li>
    </ul>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; padding: 12px; width: 640px; }
`;

const navSelectors = [
  "#nav",
  "#nav-item-1",
  "#nav-link-1",
  "#nav-item-active",
  "#nav-link-active",
  "#nav-nested",
  "#nested-item",
  "#nested-link",
  "#nav-item-3",
  "#nav-link-3",
];

const styleProperties = [
  "color",
  "display",
  "flexDirection",
  "fontWeight",
  "listStyleType",
  "margin",
  "marginBottom",
  "marginLeft",
  "padding",
  "textDecorationLine",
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

async function navStyles(page: Page) {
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
    { targets: navSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser) {
  const context = await browser.newContext({ viewport: { width: 960, height: 900 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy nav computed styles and representative pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser);

  expect(await navStyles(spectra)).toEqual(await navStyles(legacy));

  const [legacyScreenshot, spectraScreenshot] = await Promise.all([
    legacy.locator("#fixture").screenshot(),
    spectra.locator("#fixture").screenshot(),
  ]);
  expect(spectraScreenshot).toEqual(legacyScreenshot);
  await context.close();
});

test("keeps legacy nav levels, active weight, and link states", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#nav")).toHaveCSS("display", "flex");
  await expect(page.locator("#nav")).toHaveCSS("flex-direction", "column");
  await expect(page.locator("#nav")).toHaveCSS("list-style-type", "none");
  await expect(page.locator("#nav")).toHaveCSS("margin", "4px 0px");

  await expect(page.locator("#nav-link-1")).toHaveCSS("color", "rgb(102, 117, 140)");
  await expect(page.locator("#nav-link-1")).toHaveCSS("padding", "4px 8px");
  await expect(page.locator("#nav-link-1")).toHaveCSS("text-decoration-line", "none");

  await expect(page.locator("#nav-link-active")).toHaveCSS("color", "rgb(80, 92, 110)");
  await expect(page.locator("#nav-link-active")).toHaveCSS("font-weight", "700");

  await expect(page.locator("#nav-nested")).toHaveCSS("margin-bottom", "8px");
  await expect(page.locator("#nav-nested")).toHaveCSS("margin-left", "16px");

  await page.locator("#nav-link-1").hover();
  await expect(page.locator("#nav-link-1")).toHaveCSS("color", "rgb(87, 85, 217)");

  await page.locator("#nav-link-active").hover();
  await expect(page.locator("#nav-link-active")).toHaveCSS("color", "rgb(87, 85, 217)");

  await page.locator("#nav-link-3").focus();
  await expect(page.locator("#nav-link-3")).toHaveCSS("color", "rgb(87, 85, 217)");
});

test("supports global and nested nav token overrides", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-color-text-muted: rgb(1 2 3);
        --spectra-color-text-emphasis: rgb(4 5 6);
        --spectra-color-primary: rgb(7 8 9);
        --spectra-space-1: 5px;
        --spectra-space-2: 9px;
        --spectra-space-4: 13px;
      }
      .theme-a {
        --spectra-color-text-muted: rgb(20 21 22);
        --spectra-color-text-emphasis: rgb(23 24 25);
        --spectra-color-primary: rgb(26 27 28);
        --spectra-space-1: 15px;
        --spectra-space-2: 25px;
        --spectra-space-4: 35px;
      }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <ul id="global" class="nav">
        <li class="nav-item"><a id="global-link" href="#nav">Global</a></li>
        <li class="nav-item active"><a id="global-active" href="#nav">Active</a>
          <ul id="global-nested" class="nav"><li class="nav-item"><a href="#nav">Nested</a></li></ul>
        </li>
      </ul>
      <div class="theme-a">
        <ul id="a" class="nav">
          <li class="nav-item"><a id="a-link" href="#nav">Theme A</a></li>
          <li class="nav-item active"><a id="a-active" href="#nav">Active</a>
            <ul id="a-nested" class="nav"><li class="nav-item"><a href="#nav">Nested</a></li></ul>
          </li>
        </ul>
      </div>
      <ul id="after" class="nav">
        <li class="nav-item"><a id="after-link" href="#nav">After</a></li>
      </ul>
    `;
  });

  await expect(page.locator("#global-link")).toHaveCSS("color", "rgb(1, 2, 3)");
  await expect(page.locator("#global-link")).toHaveCSS("padding", "5px 9px");
  await expect(page.locator("#global-active")).toHaveCSS("color", "rgb(4, 5, 6)");
  await expect(page.locator("#global-nested")).toHaveCSS("margin-bottom", "9px");
  await expect(page.locator("#global-nested")).toHaveCSS("margin-left", "13px");

  await expect(page.locator("#a-link")).toHaveCSS("color", "rgb(20, 21, 22)");
  await expect(page.locator("#a-link")).toHaveCSS("padding", "15px 25px");
  await expect(page.locator("#a-active")).toHaveCSS("color", "rgb(23, 24, 25)");
  await expect(page.locator("#a-nested")).toHaveCSS("margin-bottom", "25px");
  await expect(page.locator("#a-nested")).toHaveCSS("margin-left", "35px");

  await expect(page.locator("#after-link")).toHaveCSS("color", "rgb(1, 2, 3)");
  await expect(page.locator("#after-link")).toHaveCSS("padding", "5px 9px");

  await page.locator("#global-link").hover();
  await expect(page.locator("#global-link")).toHaveCSS("color", "rgb(7, 8, 9)");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .nav .nav-item a { color: rgb(7 8 9); }
      .nav .nav-item.active > a { color: rgb(10 11 12); font-weight: 400; }
      .nav .nav { margin-left: 20px; }
    `,
  );

  await expect(page.locator("#nav-link-1")).toHaveCSS("color", "rgb(7, 8, 9)");
  await expect(page.locator("#nav-link-active")).toHaveCSS("color", "rgb(10, 11, 12)");
  await expect(page.locator("#nav-link-active")).toHaveCSS("font-weight", "400");
  await expect(page.locator("#nav-nested")).toHaveCSS("margin-left", "20px");
});
