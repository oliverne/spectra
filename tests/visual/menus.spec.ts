import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <ul id="menu" class="menu">
      <li id="menu-item-1" class="menu-item"><a id="link-1" href="#menus">Slack</a></li>
      <li id="menu-item-active" class="menu-item">
        <a id="link-active" class="active" href="#menus">My profile</a>
        <div id="menu-badge" class="menu-badge">
          <label id="menu-label" class="label label-primary">2</label>
        </div>
      </li>
      <li id="menu-item-check" class="menu-item">
        <label id="menu-check" class="form-checkbox">
          <input id="menu-check-input" type="checkbox" />
          <i id="menu-check-icon" class="form-icon"></i>Public
        </label>
      </li>
      <li id="menu-item-4" class="menu-item"><a id="link-4" href="#menus">Settings</a></li>
    </ul>
    <ul id="menu-nav" class="menu menu-nav">
      <li id="nav-menu-item" class="menu-item"><a id="nav-menu-link" href="#menus">Slack</a></li>
    </ul>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; display: grid; gap: 24px; justify-items: start; padding: 12px; width: 640px; }
`;

const menuSelectors = [
  "#menu",
  "#menu-item-1",
  "#link-1",
  "#menu-item-active",
  "#link-active",
  "#menu-badge",
  "#menu-label",
  "#menu-item-check",
  "#menu-check",
  "#menu-item-4",
  "#link-4",
  "#menu-nav",
  "#nav-menu-item",
  "#nav-menu-link",
];

const styleProperties = [
  "alignItems",
  "backgroundColor",
  "borderRadius",
  "boxShadow",
  "color",
  "display",
  "height",
  "listStyleType",
  "margin",
  "marginRight",
  "marginTop",
  "minWidth",
  "padding",
  "position",
  "right",
  "textDecorationLine",
  "top",
  "transform",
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

async function menuStyles(page: Page) {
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
    { targets: menuSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser) {
  const context = await browser.newContext({ viewport: { width: 960, height: 900 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy menu computed styles and representative pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser);

  expect(await menuStyles(spectra)).toEqual(await menuStyles(legacy));

  const [legacyScreenshot, spectraScreenshot] = await Promise.all([
    legacy.locator("#fixture").screenshot(),
    spectra.locator("#fixture").screenshot(),
  ]);
  expect(spectraScreenshot).toEqual(legacyScreenshot);
  await context.close();
});

test("keeps legacy menu panel, item links, badges, and form controls", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#menu")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator("#menu")).toHaveCSS("border-radius", "2px");
  await expect(page.locator("#menu")).toHaveCSS("list-style-type", "none");
  await expect(page.locator("#menu")).toHaveCSS("margin", "0px");
  await expect(page.locator("#menu")).toHaveCSS("min-width", "180px");
  await expect(page.locator("#menu")).toHaveCSS("padding", "8px");
  await expect(page.locator("#menu")).toHaveCSS("transform", /matrix\(1, 0, 0, 1, 0, 4\)/);
  await expect(page.locator("#menu")).toHaveCSS("z-index", "300");
  expect(
    await page.locator("#menu").evaluate((element) => getComputedStyle(element).boxShadow),
  ).toContain("48, 55, 66");

  await expect(page.locator("#menu-nav")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(page.locator("#menu-nav")).toHaveCSS("box-shadow", "none");

  await expect(page.locator("#menu-item-1")).toHaveCSS("margin-top", "0px");
  await expect(page.locator("#menu-item-1")).toHaveCSS("padding", "0px 8px");
  await expect(page.locator("#menu-item-1")).toHaveCSS("position", "relative");
  await expect(page.locator("#menu-item-1")).toHaveCSS("text-decoration-line", "none");

  await expect(page.locator("#link-1")).toHaveCSS("border-radius", "2px");
  await expect(page.locator("#link-1")).toHaveCSS("color", "rgb(59, 67, 81)");
  await expect(page.locator("#link-1")).toHaveCSS("display", "block");
  await expect(page.locator("#link-1")).toHaveCSS("margin", "0px -8px");
  await expect(page.locator("#link-1")).toHaveCSS("padding", "4px 8px");
  await expect(page.locator("#link-1")).toHaveCSS("text-decoration-line", "none");

  await expect(page.locator("#link-active")).toHaveCSS("background-color", "rgb(241, 241, 252)");
  await expect(page.locator("#link-active")).toHaveCSS("color", "rgb(87, 85, 217)");

  await page.locator("#link-1").hover();
  await expect(page.locator("#link-1")).toHaveCSS("background-color", "rgb(241, 241, 252)");
  await expect(page.locator("#link-1")).toHaveCSS("color", "rgb(87, 85, 217)");

  await page.locator("#link-4").focus();
  await expect(page.locator("#link-4")).toHaveCSS("background-color", "rgb(241, 241, 252)");
  await expect(page.locator("#link-4")).toHaveCSS("color", "rgb(87, 85, 217)");

  await expect(page.locator("#menu-check")).toHaveCSS("margin", "2px 0px");
  await expect(page.locator("#menu-item-check")).toHaveCSS("margin-top", "4px");

  await expect(page.locator("#menu-badge")).toHaveCSS("align-items", "center");
  await expect(page.locator("#menu-badge")).toHaveCSS("display", "flex");
  await expect(page.locator("#menu-badge")).toHaveCSS("position", "absolute");
  await expect(page.locator("#menu-badge")).toHaveCSS("right", "0px");
  await expect(page.locator("#menu-badge")).toHaveCSS("top", "0px");
  await expect(page.locator("#menu-label")).toHaveCSS("margin-right", "8px");
});

test("supports global and nested menu token overrides", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-color-background: rgb(1 2 3);
        --spectra-color-primary: rgb(4 5 6);
        --spectra-color-secondary: rgb(7 8 9);
        --spectra-border-radius: 7px;
        --spectra-space-1: 5px;
        --spectra-space-2: 9px;
        --spectra-control-width-xs: 200px;
        --spectra-shadow-sm: 0 1px 2px rgb(10 11 12);
        --spectra-z-index-3: 7;
      }
      .theme-a {
        --spectra-color-background: rgb(20 21 22);
        --spectra-color-primary: rgb(23 24 25);
        --spectra-color-secondary: rgb(26 27 28);
        --spectra-border-radius: 13px;
        --spectra-space-1: 15px;
        --spectra-space-2: 25px;
        --spectra-control-width-xs: 260px;
        --spectra-shadow-sm: 0 3px 4px rgb(29 30 31);
        --spectra-z-index-3: 9;
      }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <ul id="global" class="menu">
        <li class="menu-item">
          <a id="global-link" href="#menus">Global</a>
          <div class="menu-badge"><label id="global-label" class="label label-primary">2</label></div>
        </li>
        <li class="menu-item">
          <label id="global-check" class="form-checkbox"><input type="checkbox" /><i class="form-icon"></i>Public</label>
        </li>
      </ul>
      <div class="theme-a">
        <ul id="a" class="menu">
          <li class="menu-item">
            <a id="a-link" href="#menus">Theme A</a>
            <div class="menu-badge"><label id="a-label" class="label label-primary">3</label></div>
          </li>
          <li class="menu-item">
            <label id="a-check" class="form-checkbox"><input type="checkbox" /><i class="form-icon"></i>Public</label>
          </li>
        </ul>
      </div>
      <ul id="after" class="menu">
        <li class="menu-item"><a id="after-link" href="#menus">After</a></li>
      </ul>
    `;
  });

  await expect(page.locator("#global")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#global")).toHaveCSS("border-radius", "7px");
  await expect(page.locator("#global")).toHaveCSS("min-width", "200px");
  await expect(page.locator("#global")).toHaveCSS("padding", "9px");
  await expect(page.locator("#global")).toHaveCSS("transform", /matrix\(1, 0, 0, 1, 0, 5\)/);
  await expect(page.locator("#global")).toHaveCSS("z-index", "7");
  expect(
    await page.locator("#global").evaluate((element) => getComputedStyle(element).boxShadow),
  ).toContain("rgb(10, 11, 12)");
  await expect(page.locator("#global-link")).toHaveCSS("border-radius", "7px");
  await expect(page.locator("#global-link")).toHaveCSS("margin", "0px -9px");
  await expect(page.locator("#global-link")).toHaveCSS("padding", "5px 9px");
  await expect(page.locator("#global-check")).toHaveCSS("margin", "2px 0px");
  await expect(page.locator("#global-label")).toHaveCSS("margin-right", "9px");

  await page.locator("#global-link").hover();
  await expect(page.locator("#global-link")).toHaveCSS("background-color", "rgb(7, 8, 9)");
  await expect(page.locator("#global-link")).toHaveCSS("color", "rgb(4, 5, 6)");

  await expect(page.locator("#a")).toHaveCSS("background-color", "rgb(20, 21, 22)");
  await expect(page.locator("#a")).toHaveCSS("border-radius", "13px");
  await expect(page.locator("#a")).toHaveCSS("min-width", "260px");
  await expect(page.locator("#a")).toHaveCSS("padding", "25px");
  await expect(page.locator("#a")).toHaveCSS("transform", /matrix\(1, 0, 0, 1, 0, 15\)/);
  await expect(page.locator("#a")).toHaveCSS("z-index", "9");
  await expect(page.locator("#a-link")).toHaveCSS("margin", "0px -25px");
  await expect(page.locator("#a-link")).toHaveCSS("padding", "15px 25px");
  await expect(page.locator("#a-label")).toHaveCSS("margin-right", "25px");

  await page.locator("#a-link").hover();
  await expect(page.locator("#a-link")).toHaveCSS("background-color", "rgb(26, 27, 28)");
  await expect(page.locator("#a-link")).toHaveCSS("color", "rgb(23, 24, 25)");

  await expect(page.locator("#after")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#after")).toHaveCSS("min-width", "200px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .menu { background: rgb(7 8 9); border-radius: 12px; }
      .menu .menu-item > a { color: rgb(10 11 12); }
      .menu .menu-item > a:hover { background: rgb(13 14 15); }
      .menu .menu-badge .label { margin-right: 3px; }
    `,
  );

  await expect(page.locator("#menu")).toHaveCSS("background-color", "rgb(7, 8, 9)");
  await expect(page.locator("#menu")).toHaveCSS("border-radius", "12px");
  await expect(page.locator("#link-1")).toHaveCSS("color", "rgb(10, 11, 12)");
  await expect(page.locator("#menu-label")).toHaveCSS("margin-right", "3px");

  await page.locator("#link-1").hover();
  await expect(page.locator("#link-1")).toHaveCSS("background-color", "rgb(13, 14, 15)");
});
