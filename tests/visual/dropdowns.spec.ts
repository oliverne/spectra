import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <div id="plain-dropdown" class="dropdown">
      <a id="plain-toggle" class="btn dropdown-toggle" tabindex="0">Dropdown</a>
      <ul id="plain-menu" class="menu">
        <li class="menu-item"><a id="plain-item" href="#menu">Slack</a></li>
        <li class="menu-item"><a href="#menu">Hipchat</a></li>
        <li class="menu-item"><a href="#menu">Skype</a></li>
      </ul>
    </div>
    <div id="group-dropdown" class="dropdown active">
      <div id="btn-group" class="btn-group">
        <a id="group-first" class="btn" href="#menu">Button</a>
        <a id="group-toggle" class="btn dropdown-toggle" tabindex="0">Caret</a>
        <ul id="group-menu" class="menu">
          <li class="menu-item"><a href="#menu">Slack</a></li>
          <li class="menu-item"><a href="#menu">Hipchat</a></li>
        </ul>
      </div>
    </div>
    <div id="right-dropdown" class="dropdown dropdown-right active">
      <a id="right-toggle" class="btn dropdown-toggle" tabindex="0">Right</a>
      <ul id="right-menu" class="menu">
        <li class="menu-item"><a href="#menu">Slack</a></li>
        <li class="menu-item"><a href="#menu">Hipchat</a></li>
      </ul>
    </div>
  </div>
`;

const fixtureCss = `
  #fixture {
    background: #fff;
    display: grid;
    gap: 24px;
    grid-template-columns: 1fr 1fr;
    min-height: 360px;
    padding: 12px;
    width: 720px;
  }
`;

const dropdownSelectors = [
  "#plain-dropdown",
  "#plain-toggle",
  "#plain-menu",
  "#plain-item",
  "#group-dropdown",
  "#btn-group",
  "#group-first",
  "#group-toggle",
  "#group-menu",
  "#right-dropdown",
  "#right-toggle",
  "#right-menu",
];

const styleProperties = [
  "animationDuration",
  "animationIterationCount",
  "animationName",
  "animationTimingFunction",
  "borderBottomLeftRadius",
  "borderBottomRightRadius",
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "display",
  "left",
  "maxHeight",
  "overflowY",
  "position",
  "right",
  "top",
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

async function dropdownStyles(page: Page) {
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
    { targets: dropdownSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser) {
  const context = await browser.newContext({ viewport: { width: 960, height: 900 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy dropdown computed styles and pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser);

  expect(await dropdownStyles(spectra)).toEqual(await dropdownStyles(legacy));
  await Promise.all([legacy.waitForTimeout(300), spectra.waitForTimeout(300)]);
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("keeps legacy focus, active, hover, right, and button-group behavior", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#plain-dropdown")).toHaveCSS("position", "relative");

  const menu = page.locator("#plain-menu");
  await expect(menu).toHaveCSS("display", "none");
  await expect(menu).toHaveCSS("position", "absolute");
  await expect(menu).toHaveCSS("left", "0px");
  await expect(menu).toHaveCSS("overflow-y", "auto");
  await expect(menu).toHaveCSS("animation-name", "slide-down");
  await expect(menu).toHaveCSS("animation-duration", "0.15s");
  await expect(menu).toHaveCSS("animation-timing-function", "ease");
  await expect(menu).toHaveCSS("animation-iteration-count", "1");
  const expectedMaxHeight = await page.evaluate(() => `${window.innerHeight / 2}px`);
  await expect(menu).toHaveCSS("max-height", expectedMaxHeight);

  await page.locator("#plain-toggle").focus();
  await expect(menu).toHaveCSS("display", "block");

  const geometry = await page.evaluate(() => {
    const dropdown = document.querySelector("#plain-dropdown") as HTMLElement;
    const menuElement = document.querySelector("#plain-menu") as HTMLElement;
    return {
      dropdownHeight: dropdown.offsetHeight,
      menuOffset: menuElement.offsetTop,
    };
  });
  expect(geometry.menuOffset).toBeCloseTo(geometry.dropdownHeight, 1);

  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await expect(menu).toHaveCSS("display", "none");

  await page.locator("#plain-dropdown").evaluate((element) => element.classList.add("active"));
  await menu.hover();
  await page.locator("#plain-dropdown").evaluate((element) => element.classList.remove("active"));
  await expect(menu).toHaveCSS("display", "block");
  await page.mouse.move(2, 2);
  await expect(menu).toHaveCSS("display", "none");

  await expect(page.locator("#group-menu")).toHaveCSS("display", "block");
  await expect(page.locator("#group-first")).toHaveCSS("border-top-right-radius", "0px");
  await expect(page.locator("#group-toggle")).toHaveCSS("border-top-left-radius", "0px");
  await expect(page.locator("#group-toggle")).toHaveCSS("border-bottom-left-radius", "0px");
  await expect(page.locator("#group-toggle")).toHaveCSS("border-top-right-radius", "2px");
  await expect(page.locator("#group-toggle")).toHaveCSS("border-bottom-right-radius", "2px");

  await expect(page.locator("#right-menu")).toHaveCSS("display", "block");
  await expect(page.locator("#right-menu")).toHaveCSS("right", "0px");
  const rightEdges = await page.evaluate(() => {
    const dropdown = document.querySelector("#right-dropdown") as HTMLElement;
    const menu = document.querySelector("#right-menu") as HTMLElement;
    return {
      dropdownRight: dropdown.getBoundingClientRect().right,
      menuRight: menu.getBoundingClientRect().right,
    };
  });
  expect(rightEdges.menuRight).toBeCloseTo(rightEdges.dropdownRight, 1);
});

test("binds the button-group radius to the global and nested token", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-border-radius: 7px;
      }
      .theme-a {
        --spectra-border-radius: 13px;
      }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <div id="global" class="dropdown active">
        <div class="btn-group">
          <a class="btn" href="#menu">Button</a>
          <a id="global-toggle" class="btn dropdown-toggle" tabindex="0">Caret</a>
          <ul class="menu"><li class="menu-item"><a href="#menu">Slack</a></li></ul>
        </div>
      </div>
      <div class="theme-a">
        <div id="a" class="dropdown active">
          <div class="btn-group">
            <a class="btn" href="#menu">Button</a>
            <a id="a-toggle" class="btn dropdown-toggle" tabindex="0">Caret</a>
            <ul class="menu"><li class="menu-item"><a href="#menu">Slack</a></li></ul>
          </div>
        </div>
      </div>
      <div id="after" class="dropdown active">
        <div class="btn-group">
          <a class="btn" href="#menu">Button</a>
          <a id="after-toggle" class="btn dropdown-toggle" tabindex="0">Caret</a>
          <ul class="menu"><li class="menu-item"><a href="#menu">Slack</a></li></ul>
        </div>
      </div>
    `;
  });

  await expect(page.locator("#global-toggle")).toHaveCSS("border-top-right-radius", "7px");
  await expect(page.locator("#global-toggle")).toHaveCSS("border-bottom-right-radius", "7px");
  await expect(page.locator("#global-toggle")).toHaveCSS("border-top-left-radius", "0px");
  await expect(page.locator("#a-toggle")).toHaveCSS("border-top-right-radius", "13px");
  await expect(page.locator("#a-toggle")).toHaveCSS("border-bottom-right-radius", "13px");
  await expect(page.locator("#after-toggle")).toHaveCSS("border-top-right-radius", "7px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .dropdown .menu { animation: none; display: block; max-height: 10rem; }
      .dropdown.dropdown-right .menu { right: 5px; }
      .dropdown .btn-group .dropdown-toggle:nth-last-child(2) { border-top-right-radius: 9px; }
    `,
  );

  await expect(page.locator("#plain-menu")).toHaveCSS("display", "block");
  await expect(page.locator("#plain-menu")).toHaveCSS("animation-name", "none");
  await expect(page.locator("#plain-menu")).toHaveCSS("max-height", "200px");
  await expect(page.locator("#right-menu")).toHaveCSS("right", "5px");
  await expect(page.locator("#group-toggle")).toHaveCSS("border-top-right-radius", "9px");
});
