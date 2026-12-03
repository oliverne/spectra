import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <div id="px" class="parallax">
      <div id="px-tl" class="parallax-top-left" tabindex="1"></div>
      <div id="px-tr" class="parallax-top-right" tabindex="2"></div>
      <div id="px-bl" class="parallax-bottom-left" tabindex="3"></div>
      <div id="px-br" class="parallax-bottom-right" tabindex="4"></div>
      <div id="px-content" class="parallax-content">
        <div id="px-front" class="parallax-front">
          <h2>Spectra</h2>
        </div>
        <div class="parallax-back">
          <div style="background: #5755d9; height: 180px; width: 320px;"></div>
        </div>
      </div>
    </div>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; padding: 24px; width: 400px; }
  #px { width: 320px; }
`;

const parallaxSelectors = [
  "#px",
  "#px-tl",
  "#px-tr",
  "#px-bl",
  "#px-br",
  "#px-content",
  "#px-front",
];

const styleProperties = [
  "alignItems",
  "boxShadow",
  "color",
  "display",
  "height",
  "justifyContent",
  "left",
  "position",
  "right",
  "textAlign",
  "textShadow",
  "top",
  "transformStyle",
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

async function parallaxStyles(page: Page) {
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
    { targets: parallaxSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser, legacyCss: string[], spectraCss: string[]) {
  const context = await browser.newContext({ viewport: { width: 640, height: 480 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy parallax computed styles and pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(
    browser,
    [legacyBase, legacyBundle],
    [spectraBase, spectraBundle],
  );

  expect(await parallaxStyles(spectra)).toEqual(await parallaxStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot({ animations: "disabled" })).toEqual(
    await legacy.locator("#fixture").screenshot({ animations: "disabled" }),
  );
  await context.close();
});

test("renders the experimentals bundle standalone like the legacy bundle", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser, [legacyBundle], [spectraBundle]);

  expect(await parallaxStyles(spectra)).toEqual(await parallaxStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot({ animations: "disabled" })).toEqual(
    await legacy.locator("#fixture").screenshot({ animations: "disabled" }),
  );
  await context.close();
});

test("applies 4-direction focus transforms and fade gradients", async ({ page }) => {
  await render(page, [spectraBase, spectraBundle]);

  await expect(page.locator("#px-content")).toHaveCSS(
    "box-shadow",
    "rgba(48, 55, 66, 0.3) 0px 20px 42px 0px",
  );
  await expect(page.locator("#px-front")).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(page.locator("#px-front")).toHaveCSS(
    "text-shadow",
    "rgba(48, 55, 66, 0.75) 0px 0px 20px",
  );

  for (const id of ["#px-tl", "#px-tr", "#px-bl", "#px-br"]) {
    await page.locator(id).focus();
    const bgImage = await page
      .locator("#px-content")
      .evaluate((el) => getComputedStyle(el, "::before").backgroundImage);
    expect(bgImage).toContain("linear-gradient");
  }
});

test("binds parallax shadow and text-shadow to global and nested tokens", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      :root {
        --spectra-shadow-xxl: 0 2px 4px rgb(1 2 3 / 50%);
        --spectra-color-text-shadow: rgb(4 5 6 / 80%);
        --spectra-color-on-accent: rgb(7 8 9);
      }
      .theme-a {
        --spectra-shadow-xxl: 0 4px 8px rgb(10 11 12 / 60%);
        --spectra-color-text-shadow: rgb(13 14 15 / 90%);
        --spectra-color-on-accent: rgb(16 17 18);
      }
    `,
  );

  await expect(page.locator("#px-content")).toHaveCSS(
    "box-shadow",
    "rgba(1, 2, 3, 0.5) 0px 2px 4px 0px",
  );
  await expect(page.locator("#px-front")).toHaveCSS(
    "text-shadow",
    "rgba(4, 5, 6, 0.8) 0px 0px 20px",
  );
  await expect(page.locator("#px-front")).toHaveCSS("color", "rgb(7, 8, 9)");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      `<div class="theme-a">
        <div class="parallax">
          <div id="a-content" class="parallax-content">
            <div id="a-front" class="parallax-front">A</div>
          </div>
        </div>
      </div>`,
    );
  });

  await expect(page.locator("#a-content")).toHaveCSS(
    "box-shadow",
    "rgba(10, 11, 12, 0.6) 0px 4px 8px 0px",
  );
  await expect(page.locator("#a-front")).toHaveCSS(
    "text-shadow",
    "rgba(13, 14, 15, 0.9) 0px 0px 20px",
  );
  await expect(page.locator("#a-front")).toHaveCSS("color", "rgb(16, 17, 18)");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      .parallax .parallax-front { color: rgb(20 30 40); }
      .parallax .parallax-content { box-shadow: none; }
    `,
  );

  await expect(page.locator("#px-front")).toHaveCSS("color", "rgb(20, 30, 40)");
  await expect(page.locator("#px-content")).toHaveCSS("box-shadow", "none");
});
