import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const spriteSvg = encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='120' height='720'>" +
    "<rect width='120' height='240' y='0' fill='#5755d9'/>" +
    "<rect width='120' height='240' y='240' fill='#32b643'/>" +
    "<rect width='120' height='240' y='480' fill='#ffb700'/>" +
    "</svg>",
);

const fixture = `
  <div id="fixture">
    <div id="v360" class="viewer-360">
      <input id="v-slider-18" class="viewer-slider" type="range" min="1" max="36" value="18">
      <img id="v-image-18" class="viewer-image img-responsive" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='60'/%3E" style="background-image: url('data:image/svg+xml,${spriteSvg}'); height: 60px; width: 120px;" alt="">
    </div>
    <div id="v360-mismatch" class="viewer-360">
      <input id="v-slider-mismatch" class="viewer-slider" type="range" min="1" max="24" value="18">
      <img id="v-image-mismatch" class="viewer-image img-responsive" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='60'/%3E" style="background-image: url('data:image/svg+xml,${spriteSvg}'); height: 60px; width: 120px;" alt="">
    </div>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; padding: 12px; width: 400px; }
`;

const viewerSelectors = [
  "#v360",
  "#v-slider-18",
  "#v-image-18",
  "#v-slider-mismatch",
  "#v-image-mismatch",
];

const styleProperties = [
  "alignItems",
  "backgroundRepeat",
  "backgroundSize",
  "cursor",
  "display",
  "flexDirection",
  "margin",
  "maxWidth",
  "order",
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

async function viewerStyles(page: Page) {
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
    { targets: viewerSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser, legacyCss: string[], spectraCss: string[]) {
  const context = await browser.newContext({ viewport: { width: 640, height: 480 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy viewer-360 computed styles and pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(
    browser,
    [legacyBase, legacyBundle],
    [spectraBase, spectraBundle],
  );

  expect(await viewerStyles(spectra)).toEqual(await viewerStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("renders the experimentals bundle standalone like the legacy bundle", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser, [legacyBundle], [spectraBundle]);

  expect(await viewerStyles(spectra)).toEqual(await viewerStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("maps value 1, 2, 18, 35, 36 to (N-1)/35 and ignores mismatched max", async ({ page }) => {
  await render(page, [spectraBase, spectraBundle]);

  await expect(page.locator("#v360")).toHaveCSS("display", "flex");
  await expect(page.locator("#v360")).toHaveCSS("flex-direction", "column");
  await expect(page.locator("#v360")).toHaveCSS("align-items", "center");
  await expect(page.locator("#v-slider-18")).toHaveCSS("cursor", "ew-resize");
  await expect(page.locator("#v-slider-18")).toHaveCSS("order", "2");
  await expect(page.locator("#v-image-18")).toHaveCSS("order", "1");

  // max="24" must not match [max="36"]
  const mismatchY = await page
    .locator("#v-image-mismatch")
    .evaluate((el) => Number.parseFloat(getComputedStyle(el).backgroundPositionY));
  expect(mismatchY).toBe(0);

  for (const frame of [1, 2, 18, 35, 36]) {
    await page.locator("#v-slider-18").evaluate((el, value) => {
      el.setAttribute("value", String(value));
    }, frame);
    const positionY = await page
      .locator("#v-image-18")
      .evaluate((el) => Number.parseFloat(getComputedStyle(el).backgroundPositionY));
    const expectedPercent = ((frame - 1) / 35) * 100;
    expect(positionY).toBeCloseTo(expectedPercent, 4);
  }
});

test("binds viewer-360 slider margin to global and nested spacing tokens", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      :root {
        --spectra-space-5: 18px;
      }
      .theme-a {
        --spectra-space-5: 28px;
      }
    `,
  );

  await expect(page.locator("#v-slider-18")).toHaveCSS("margin", "18px");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      `<div class="theme-a">
        <div class="viewer-360">
          <input id="a-slider" class="viewer-slider" type="range" min="1" max="36" value="1">
          <div class="viewer-image"></div>
        </div>
      </div>`,
    );
  });

  await expect(page.locator("#a-slider")).toHaveCSS("margin", "28px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      .viewer-360 .viewer-slider { width: 80%; }
      .viewer-360 .viewer-image { background-repeat: repeat-y; }
    `,
  );

  const sliderWidth = await page
    .locator("#v-slider-18")
    .evaluate((el) => Number.parseFloat(getComputedStyle(el).width));
  expect(sliderWidth).toBeCloseTo(300.8, 1);
  await expect(page.locator("#v-image-18")).toHaveCSS("background-repeat", "repeat-y");
});
