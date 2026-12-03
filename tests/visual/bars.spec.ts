import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <div id="bar" class="bar">
      <div id="bar-25" class="bar-item" style="width: 25%">25%</div>
      <div id="bar-50" class="bar-item" style="width: 50%">50%</div>
      <div id="bar-last" class="bar-item" style="width: 25%"></div>
    </div>
    <div id="bar-sm" class="bar bar-sm">
      <div id="bar-sm-item" class="bar-item" style="width: 40%"></div>
    </div>
    <div id="bar-slider" class="bar bar-slider">
      <div id="slider-item" class="bar-item" style="width: 50%">
        <button id="slider-btn" class="bar-slider-btn" type="button"></button>
      </div>
    </div>
    <div id="bar-slider-range" class="bar bar-slider">
      <div id="range-item-a" class="bar-item" style="width: 15%">
        <button id="range-btn-a" class="bar-slider-btn" type="button"></button>
      </div>
      <div id="range-item-b" class="bar-item" style="width: 65%">
        <button id="range-btn-b" class="bar-slider-btn" type="button"></button>
      </div>
    </div>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; display: grid; gap: 24px; padding: 12px; width: 720px; }
`;

const barSelectors = [
  "#bar",
  "#bar-25",
  "#bar-50",
  "#bar-last",
  "#bar-sm",
  "#bar-sm-item",
  "#bar-slider",
  "#slider-item",
  "#slider-btn",
  "#bar-slider-range",
  "#range-item-a",
  "#range-btn-a",
  "#range-btn-b",
];

const styleProperties = [
  "backgroundColor",
  "borderBottomLeftRadius",
  "borderBottomRightRadius",
  "borderRadius",
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "boxShadow",
  "color",
  "display",
  "flexShrink",
  "flexWrap",
  "fontSize",
  "height",
  "left",
  "lineHeight",
  "margin",
  "padding",
  "position",
  "right",
  "textAlign",
  "top",
  "transform",
  "width",
  "zIndex",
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

async function barStyles(page: Page) {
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
    { targets: barSelectors, properties: styleProperties },
  );
}

async function numericStyle(page: Page, selector: string, property: string) {
  return page
    .locator(selector)
    .evaluate(
      (element, name) => Number.parseFloat(getComputedStyle(element)[name as never] as string),
      property,
    );
}

async function withTwoPages(browser: Browser) {
  const context = await browser.newContext({ viewport: { width: 960, height: 900 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy bar computed styles and representative pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser);

  expect(await barStyles(spectra)).toEqual(await barStyles(legacy));

  const [legacyScreenshot, spectraScreenshot] = await Promise.all([
    legacy.locator("#fixture").screenshot(),
    spectra.locator("#fixture").screenshot(),
  ]);
  expect(spectraScreenshot).toEqual(legacyScreenshot);
  await context.close();
});

test("keeps legacy bar sizes, segment radii, and slider states", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#bar")).toHaveCSS("display", "flex");
  await expect(page.locator("#bar")).toHaveCSS("flex-wrap", "nowrap");
  await expect(page.locator("#bar")).toHaveCSS("background-color", "rgb(238, 240, 243)");
  await expect(page.locator("#bar")).toHaveCSS("border-radius", "2px");
  await expect(page.locator("#bar")).toHaveCSS("height", "16px");
  await expect(page.locator("#bar-sm")).toHaveCSS("height", "4px");

  await expect(page.locator("#bar-25")).toHaveCSS("background-color", "rgb(87, 85, 217)");
  await expect(page.locator("#bar-25")).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(page.locator("#bar-25")).toHaveCSS("display", "block");
  await expect(page.locator("#bar-25")).toHaveCSS("flex-shrink", "0");
  await expect(page.locator("#bar-25")).toHaveCSS("font-size", "14px");
  await expect(page.locator("#bar-25")).toHaveCSS("line-height", "16px");
  await expect(page.locator("#bar-25")).toHaveCSS("height", "16px");
  await expect(page.locator("#bar-25")).toHaveCSS("text-align", "center");
  await expect(page.locator("#bar-25")).toHaveCSS("border-top-left-radius", "2px");
  await expect(page.locator("#bar-25")).toHaveCSS("border-bottom-left-radius", "2px");
  await expect(page.locator("#bar-50")).toHaveCSS("border-top-left-radius", "0px");
  await expect(page.locator("#bar-last")).toHaveCSS("border-top-right-radius", "2px");
  await expect(page.locator("#bar-last")).toHaveCSS("border-bottom-right-radius", "2px");
  await expect(page.locator("#bar-last")).toHaveCSS("flex-shrink", "1");

  await expect(page.locator("#bar-slider")).toHaveCSS("height", "2px");
  await expect(page.locator("#bar-slider")).toHaveCSS("position", "relative");
  await expect(page.locator("#bar-slider")).toHaveCSS("margin", "8px 0px");
  await expect(page.locator("#slider-item")).toHaveCSS("position", "absolute");
  await expect(page.locator("#slider-item")).toHaveCSS("left", "0px");
  await expect(page.locator("#slider-item")).toHaveCSS("padding", "0px");
  await expect(page.locator("#range-item-a")).toHaveCSS("background-color", "rgb(238, 240, 243)");
  await expect(page.locator("#range-item-a")).toHaveCSS("z-index", "1");

  await expect(page.locator("#slider-btn")).toHaveCSS("background-color", "rgb(87, 85, 217)");
  await expect(page.locator("#slider-btn")).toHaveCSS("border-top-width", "0px");
  await expect(page.locator("#slider-btn")).toHaveCSS("border-radius", "50%");
  await expect(page.locator("#slider-btn")).toHaveCSS("height", "12px");
  await expect(page.locator("#slider-btn")).toHaveCSS("width", "12px");
  await expect(page.locator("#slider-btn")).toHaveCSS("position", "absolute");
  await expect(page.locator("#slider-btn")).toHaveCSS("right", "0px");
  const sliderGeometry = await page.evaluate(() => {
    const slider = document.querySelector("#bar-slider");
    const button = document.querySelector("#slider-btn");
    if (!slider || !button) return { top: Number.NaN, sliderHeight: Number.NaN };
    return {
      top: Number.parseFloat(getComputedStyle(button).top),
      sliderHeight: (slider as HTMLElement).getBoundingClientRect().height,
    };
  });
  expect(sliderGeometry.top).toBeCloseTo(sliderGeometry.sliderHeight / 2, 1);
  await expect(page.locator("#slider-btn")).toHaveCSS("transform", /matrix\(1, 0, 0, 1, 6, -6\)/);

  const sliderButton = page.locator("#slider-btn");
  await sliderButton.hover();
  await page.mouse.down();
  const activeShadow = await sliderButton.evaluate(
    (element) => getComputedStyle(element).boxShadow,
  );
  await page.mouse.up();
  expect(activeShadow).toContain("rgb(87, 85, 217)");
  expect(activeShadow).not.toBe("none");
});

test("supports global and nested bar token overrides", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-color-background-muted: rgb(1 2 3);
        --spectra-color-primary: rgb(4 5 6);
        --spectra-color-on-accent: rgb(7 8 9);
        --spectra-border-radius: 7px;
        --spectra-border-width-lg: 3px;
        --spectra-space-1: 5px;
        --spectra-space-3: 9px;
        --spectra-space-4: 15px;
        --spectra-font-size-sm: 11px;
        --spectra-z-index-active: 6;
      }
      .theme-a {
        --spectra-color-background-muted: rgb(20 21 22);
        --spectra-color-primary: rgb(23 24 25);
        --spectra-color-on-accent: rgb(26 27 28);
        --spectra-border-radius: 13px;
        --spectra-border-width-lg: 5px;
        --spectra-space-1: 15px;
        --spectra-space-3: 25px;
        --spectra-space-4: 35px;
        --spectra-font-size-sm: 13px;
        --spectra-z-index-active: 8;
      }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <div id="global" class="bar"><div id="global-item" class="bar-item" style="width: 50%">50%</div></div>
      <div id="global-sm" class="bar bar-sm"><div class="bar-item" style="width: 50%"></div></div>
      <div id="global-slider" class="bar bar-slider">
        <div id="global-slider-item" class="bar-item" style="width: 25%">
          <button id="global-slider-btn" class="bar-slider-btn" type="button"></button>
        </div>
        <div class="bar-item" style="width: 50%"></div>
      </div>
      <div class="theme-a">
        <div id="a" class="bar"><div id="a-item" class="bar-item" style="width: 50%">50%</div></div>
        <div id="a-sm" class="bar bar-sm"><div class="bar-item" style="width: 50%"></div></div>
        <div id="a-slider" class="bar bar-slider">
          <div id="a-slider-item" class="bar-item" style="width: 25%">
            <button id="a-slider-btn" class="bar-slider-btn" type="button"></button>
          </div>
          <div class="bar-item" style="width: 50%"></div>
        </div>
      </div>
      <div id="after" class="bar"><div id="after-item" class="bar-item" style="width: 50%"></div></div>
    `;
  });

  await expect(page.locator("#global")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#global")).toHaveCSS("border-radius", "7px");
  await expect(page.locator("#global")).toHaveCSS("height", "15px");
  await expect(page.locator("#global-item")).toHaveCSS("background-color", "rgb(4, 5, 6)");
  await expect(page.locator("#global-item")).toHaveCSS("color", "rgb(7, 8, 9)");
  await expect(page.locator("#global-item")).toHaveCSS("font-size", "11px");
  await expect(page.locator("#global-item")).toHaveCSS("line-height", "15px");
  await expect(page.locator("#global-item")).toHaveCSS("border-top-left-radius", "7px");
  await expect(page.locator("#global-sm")).toHaveCSS("height", "5px");
  await expect(page.locator("#global-slider")).toHaveCSS("height", "3px");
  await expect(page.locator("#global-slider-item")).toHaveCSS("z-index", "6");
  await expect(page.locator("#global-slider-btn")).toHaveCSS("height", "9px");
  await expect(page.locator("#global-slider-btn")).toHaveCSS("width", "9px");

  await expect(page.locator("#a")).toHaveCSS("background-color", "rgb(20, 21, 22)");
  await expect(page.locator("#a")).toHaveCSS("border-radius", "13px");
  await expect(page.locator("#a")).toHaveCSS("height", "35px");
  await expect(page.locator("#a-item")).toHaveCSS("background-color", "rgb(23, 24, 25)");
  await expect(page.locator("#a-item")).toHaveCSS("color", "rgb(26, 27, 28)");
  await expect(page.locator("#a-item")).toHaveCSS("font-size", "13px");
  await expect(page.locator("#a-item")).toHaveCSS("border-top-left-radius", "13px");
  await expect(page.locator("#a-sm")).toHaveCSS("height", "15px");
  await expect(page.locator("#a-slider")).toHaveCSS("height", "5px");
  await expect(page.locator("#a-slider-item")).toHaveCSS("z-index", "8");
  await expect(page.locator("#a-slider-btn")).toHaveCSS("height", "25px");
  await expect(page.locator("#a-slider-btn")).toHaveCSS("width", "25px");

  await expect(page.locator("#after")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#after")).toHaveCSS("height", "15px");
  expect(await numericStyle(page, "#after-item", "fontSize")).toBeCloseTo(11, 1);
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .bar { background: rgb(7 8 9); border-radius: 9px; }
      .bar .bar-item { color: rgb(10 11 12); }
      .bar-slider .bar-slider-btn { border-radius: 4px; }
    `,
  );

  await expect(page.locator("#bar")).toHaveCSS("background-color", "rgb(7, 8, 9)");
  await expect(page.locator("#bar")).toHaveCSS("border-radius", "9px");
  await expect(page.locator("#bar-25")).toHaveCSS("color", "rgb(10, 11, 12)");
  await expect(page.locator("#slider-btn")).toHaveCSS("border-radius", "4px");
});
