import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const slides = Array.from({ length: 8 }, (_, index) => {
  const num = index + 1;
  const prev = num === 1 ? 8 : num - 1;
  const next = num === 8 ? 1 : num + 1;
  return `
    <figure class="carousel-item" id="c-item-${num}">
      <label class="item-prev btn btn-action btn-lg" for="slide-${prev}" id="c-prev-${num}">&lt;</label>
      <label class="item-next btn btn-action btn-lg" for="slide-${next}" id="c-next-${num}">&gt;</label>
      <div class="slide-box" style="background: hsl(${index * 40}, 60%, 60%); height: 100%; width: 100%;">Slide ${num}</div>
    </figure>
  `;
}).join("");

const locators = Array.from({ length: 8 }, (_, index) => {
  const num = index + 1;
  return `<input class="carousel-locator" id="slide-${num}" type="radio" name="carousel-radio" hidden ${num === 1 ? "checked" : ""}>`;
}).join("");

const navItems = Array.from({ length: 8 }, (_, index) => {
  const num = index + 1;
  return `<label class="nav-item text-hide c-hand" for="slide-${num}" id="c-nav-${num}">${num}</label>`;
}).join("");

const fixture = `
  <div id="fixture">
    <div id="carousel" class="carousel">
      ${locators}
      <div id="carousel-container" class="carousel-container">
        ${slides}
      </div>
      <div id="carousel-nav" class="carousel-nav">
        ${navItems}
      </div>
    </div>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; padding: 12px; width: 480px; }
  #carousel { width: 400px; }
`;

const carouselSelectors = [
  "#carousel",
  "#carousel-container",
  "#c-item-1",
  "#c-item-2",
  "#c-prev-1",
  "#c-next-1",
  "#carousel-nav",
  "#c-nav-1",
  "#c-nav-2",
];

const styleProperties = [
  "animationName",
  "animationDuration",
  "backgroundColor",
  "borderBottomColor",
  "bottom",
  "color",
  "display",
  "flex",
  "height",
  "justifyContent",
  "left",
  "margin",
  "maxWidth",
  "opacity",
  "overflow",
  "position",
  "right",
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

async function carouselStyles(page: Page) {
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
    { targets: carouselSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser, legacyCss: string[], spectraCss: string[]) {
  const context = await browser.newContext({ viewport: { width: 640, height: 480 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy carousel computed styles and pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(
    browser,
    [legacyBase, legacyBundle],
    [spectraBase, spectraBundle],
  );

  expect(await carouselStyles(spectra)).toEqual(await carouselStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot({ animations: "disabled" })).toEqual(
    await legacy.locator("#fixture").screenshot({ animations: "disabled" }),
  );
  await context.close();
});

test("renders the experimentals bundle standalone like the legacy bundle", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser, [legacyBundle], [spectraBundle]);

  expect(await carouselStyles(spectra)).toEqual(await carouselStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot({ animations: "disabled" })).toEqual(
    await legacy.locator("#fixture").screenshot({ animations: "disabled" }),
  );
  await context.close();
});

test("switches all 8 locators and keeps keyframe names and hover controls", async ({ page }) => {
  await render(page, [spectraBase, spectraBundle]);

  await expect(page.locator("#carousel")).toHaveCSS("position", "relative");
  await expect(page.locator("#carousel")).toHaveCSS("overflow", "hidden");
  await expect(page.locator("#carousel")).toHaveCSS("z-index", "1");

  for (let index = 1; index <= 8; index += 1) {
    await page.locator(`#c-nav-${index}`).click();
    await expect(page.locator(`#c-item-${index}`)).toHaveCSS("animation-name", "carousel-slidein");
    await expect(page.locator(`#c-item-${index}`)).toHaveCSS("animation-duration", "0.75s");
    await expect(page.locator(`#c-item-${index}`)).toHaveCSS("opacity", "1");
    await expect(page.locator(`#c-item-${index}`)).toHaveCSS("z-index", "100");
    await expect(page.locator(`#c-nav-${index}`)).toHaveCSS("color", "rgb(247, 248, 249)");

    const other = index === 1 ? 2 : 1;
    await expect(page.locator(`#c-item-${other}`)).toHaveCSS("animation-name", "carousel-slideout");
    await expect(page.locator(`#c-item-${other}`)).toHaveCSS("animation-duration", "1s");
  }

  await page.locator("#c-nav-1").click();
  await expect(page.locator("#c-prev-1")).toHaveCSS("opacity", "0");
  await page.locator("#c-item-1").hover();
  await expect(page.locator("#c-prev-1")).toHaveCSS("opacity", "1");
  await expect(page.locator("#c-next-1")).toHaveCSS("opacity", "1");
});

test("binds carousel colors and spacing to global and nested tokens", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      :root {
        --spectra-color-background-subtle: rgb(1 2 3);
        --spectra-color-indicator: rgb(4 5 6 / 50%);
        --spectra-color-indicator-soft: rgb(7 8 9 / 25%);
        --spectra-space-2: 14px;
      }
      .theme-a {
        --spectra-color-background-subtle: rgb(10 11 12);
        --spectra-color-indicator: rgb(13 14 15 / 60%);
        --spectra-color-indicator-soft: rgb(16 17 18 / 40%);
        --spectra-space-2: 22px;
      }
    `,
  );

  await expect(page.locator("#carousel")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#carousel-nav")).toHaveCSS("bottom", "14px");
  await expect(page.locator("#c-nav-2")).toHaveCSS("color", "rgba(4, 5, 6, 0.5)");
  await expect(page.locator("#c-prev-1")).toHaveCSS("border-bottom-color", "rgba(4, 5, 6, 0.5)");
  await expect(page.locator("#c-prev-1")).toHaveCSS("background-color", "rgba(7, 8, 9, 0.25)");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      `<div class="theme-a">
        <div id="a-carousel" class="carousel">
          <input class="carousel-locator" id="a-s1" type="radio" name="a-r" hidden checked>
          <input class="carousel-locator" id="a-s2" type="radio" name="a-r" hidden>
          <div class="carousel-container">
            <figure class="carousel-item"><label id="a-prev" class="item-prev btn"></label></figure>
          </div>
          <div id="a-nav" class="carousel-nav">
            <label class="nav-item" for="a-s1"></label>
            <label id="a-nav-2" class="nav-item" for="a-s2"></label>
          </div>
        </div>
      </div>`,
    );
  });

  await expect(page.locator("#a-carousel")).toHaveCSS("background-color", "rgb(10, 11, 12)");
  await expect(page.locator("#a-nav")).toHaveCSS("bottom", "22px");
  await expect(page.locator("#a-nav-2")).toHaveCSS("color", "rgba(13, 14, 15, 0.6)");
  await expect(page.locator("#a-prev")).toHaveCSS("border-bottom-color", "rgba(13, 14, 15, 0.6)");
  await expect(page.locator("#a-prev")).toHaveCSS("background-color", "rgba(16, 17, 18, 0.4)");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      .carousel { background: rgb(20 30 40); }
      .carousel .carousel-nav { width: 12rem; }
      .carousel .carousel-container .item-prev { left: 2rem; }
    `,
  );

  await expect(page.locator("#carousel")).toHaveCSS("background-color", "rgb(20, 30, 40)");
  await expect(page.locator("#carousel-nav")).toHaveCSS("width", "240px");
  await expect(page.locator("#c-prev-1")).toHaveCSS("left", "40px");
});
