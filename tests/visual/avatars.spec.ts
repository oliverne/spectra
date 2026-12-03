import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const transparentGif = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

const fixture = `
  <div id="fixture">
    <figure id="avatar-xl" class="avatar avatar-xl" data-initial="YZ"></figure>
    <figure id="avatar-lg" class="avatar avatar-lg" data-initial="YZ"></figure>
    <figure id="avatar" class="avatar" data-initial="YZ"></figure>
    <figure id="avatar-sm" class="avatar avatar-sm" data-initial="YZ"></figure>
    <figure id="avatar-xs" class="avatar avatar-xs" data-initial="YZ"></figure>
    <figure id="avatar-img" class="avatar"><img id="img" alt="" src="${transparentGif}" /></figure>
    <figure id="avatar-icon" class="avatar">
      <img id="icon-base" alt="" src="${transparentGif}" />
      <img id="icon" class="avatar-icon" alt="" src="${transparentGif}" />
    </figure>
    <figure id="avatar-online" class="avatar avatar-lg" data-initial="YZ">
      <i id="presence-online" class="avatar-presence online"></i>
    </figure>
    <figure id="avatar-busy" class="avatar avatar-lg" data-initial="YZ">
      <i id="presence-busy" class="avatar-presence busy"></i>
    </figure>
    <figure id="avatar-away" class="avatar avatar-lg" data-initial="YZ">
      <i id="presence-away" class="avatar-presence away"></i>
    </figure>
    <figure id="avatar-offline" class="avatar avatar-lg" data-initial="YZ">
      <i id="presence-offline" class="avatar-presence"></i>
    </figure>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; display: grid; gap: 16px; justify-items: start; padding: 12px; width: 640px; }
  #fixture img { background: rgb(0 0 0 / 8%); display: block; }
`;

const avatarSelectors = [
  "#avatar-xl",
  "#avatar-lg",
  "#avatar",
  "#avatar-sm",
  "#avatar-xs",
  "#avatar-img",
  "#img",
  "#avatar-icon",
  "#icon-base",
  "#icon",
  "#presence-online",
  "#presence-busy",
  "#presence-away",
  "#presence-offline",
];

const styleProperties = [
  "backgroundColor",
  "borderRadius",
  "bottom",
  "boxShadow",
  "color",
  "display",
  "fontSize",
  "fontWeight",
  "height",
  "left",
  "lineHeight",
  "margin",
  "padding",
  "position",
  "right",
  "top",
  "transform",
  "verticalAlign",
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

async function avatarStyles(page: Page) {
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
    { targets: avatarSelectors, properties: styleProperties },
  );
}

async function initialPseudoStyles(page: Page): Promise<Record<string, string>> {
  return page.evaluate(() => {
    const element = document.querySelector("#avatar[data-initial]");
    if (!element) return { missing: "true" };
    const style = getComputedStyle(element, "::before");
    return {
      color: style.color,
      content: style.content,
      left: style.left,
      position: style.position,
      top: style.top,
      transform: style.transform,
      zIndex: style.zIndex,
    };
  });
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

test("matches legacy avatar computed styles and representative pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser);

  expect(await avatarStyles(spectra)).toEqual(await avatarStyles(legacy));
  expect(await initialPseudoStyles(spectra)).toEqual(await initialPseudoStyles(legacy));

  const [legacyScreenshot, spectraScreenshot] = await Promise.all([
    legacy.locator("#fixture").screenshot(),
    spectra.locator("#fixture").screenshot(),
  ]);
  expect(spectraScreenshot).toEqual(legacyScreenshot);
  await context.close();
});

test("keeps legacy avatar sizes, initials, and presence states", async ({ page }) => {
  await render(page, spectraCss);

  for (const [selector, size, fontSize] of [
    ["#avatar-xl", 64, 32],
    ["#avatar-lg", 48, 24],
    ["#avatar", 32, 16],
    ["#avatar-sm", 24, 12],
    ["#avatar-xs", 16, 8],
  ] as const) {
    await expect(page.locator(selector)).toHaveCSS("width", `${size}px`);
    await expect(page.locator(selector)).toHaveCSS("height", `${size}px`);
    expect(await numericStyle(page, selector, "fontSize")).toBeCloseTo(fontSize, 1);
  }

  await expect(page.locator("#avatar")).toHaveCSS("background-color", "rgb(87, 85, 217)");
  await expect(page.locator("#avatar")).toHaveCSS("color", "rgba(255, 255, 255, 0.85)");
  await expect(page.locator("#avatar")).toHaveCSS("border-radius", "50%");
  await expect(page.locator("#avatar")).toHaveCSS("font-weight", "300");
  await expect(page.locator("#avatar")).toHaveCSS("position", "relative");
  await expect(page.locator("#avatar")).toHaveCSS("vertical-align", "middle");
  await expect(page.locator("#avatar")).toHaveCSS("margin", "0px");

  await expect(page.locator("#img")).toHaveCSS("border-radius", "50%");
  await expect(page.locator("#img")).toHaveCSS("width", "32px");
  await expect(page.locator("#img")).toHaveCSS("height", "32px");
  await expect(page.locator("#img")).toHaveCSS("z-index", "1");
  await expect(page.locator("#icon")).toHaveCSS("width", "16px");
  await expect(page.locator("#icon")).toHaveCSS("height", "16px");
  await expect(page.locator("#icon")).toHaveCSS("padding", "2px");
  await expect(page.locator("#icon")).toHaveCSS("z-index", "2");

  const initial = await initialPseudoStyles(page);
  expect(initial).toMatchObject({
    color: "rgba(255, 255, 255, 0.85)",
    content: '"YZ"',
    position: "absolute",
    zIndex: "1",
  });
  expect(initial.transform).toMatch(/^matrix\(/);

  await expect(page.locator("#presence-online")).toHaveCSS("background-color", "rgb(50, 182, 67)");
  await expect(page.locator("#presence-busy")).toHaveCSS("background-color", "rgb(232, 86, 0)");
  await expect(page.locator("#presence-away")).toHaveCSS("background-color", "rgb(255, 183, 0)");
  await expect(page.locator("#presence-offline")).toHaveCSS(
    "background-color",
    "rgb(188, 195, 206)",
  );
  await expect(page.locator("#presence-offline")).toHaveCSS("border-radius", "50%");
  await expect(page.locator("#presence-offline")).toHaveCSS("position", "absolute");
  await expect(page.locator("#presence-offline")).toHaveCSS("width", "12px");
  await expect(page.locator("#presence-offline")).toHaveCSS("height", "12px");
  await expect(page.locator("#presence-offline")).toHaveCSS("padding", "2px");
  await expect(page.locator("#presence-offline")).toHaveCSS("z-index", "2");
  expect(await numericStyle(page, "#presence-offline", "right")).toBeCloseTo(7.0272, 1);
  expect(await numericStyle(page, "#presence-offline", "bottom")).toBeCloseTo(7.0272, 1);
});

test("supports global and nested avatar token overrides", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-color-primary: rgb(1 2 3);
        --spectra-color-on-accent-soft: rgb(4 5 6);
        --spectra-avatar-size: 50px;
        --spectra-avatar-size-xs: 24px;
      }
      .theme-a {
        --spectra-color-primary: rgb(7 8 9);
        --spectra-color-on-accent-soft: rgb(10 11 12);
        --spectra-avatar-size: 60px;
        --spectra-avatar-size-xs: 30px;
      }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <figure id="global" class="avatar" data-initial="YZ"><i id="global-presence" class="avatar-presence online"></i></figure>
      <figure id="global-xs" class="avatar avatar-xs" data-initial="YZ"></figure>
      <div class="theme-a">
        <figure id="a" class="avatar" data-initial="YZ"></figure>
        <figure id="a-xs" class="avatar avatar-xs" data-initial="YZ"></figure>
      </div>
      <figure id="after" class="avatar" data-initial="YZ"></figure>
    `;
  });

  await expect(page.locator("#global")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#global")).toHaveCSS("color", "rgb(4, 5, 6)");
  await expect(page.locator("#global")).toHaveCSS("width", "50px");
  await expect(page.locator("#global")).toHaveCSS("height", "50px");
  expect(await numericStyle(page, "#global", "fontSize")).toBeCloseTo(25, 1);
  expect(await numericStyle(page, "#global-presence", "height")).toBeCloseTo(12.5, 1);
  await expect(page.locator("#global-xs")).toHaveCSS("width", "24px");
  await expect(page.locator("#global-xs")).toHaveCSS("height", "24px");
  expect(await numericStyle(page, "#global-xs", "fontSize")).toBeCloseTo(12, 1);

  await expect(page.locator("#a")).toHaveCSS("background-color", "rgb(7, 8, 9)");
  await expect(page.locator("#a")).toHaveCSS("color", "rgb(10, 11, 12)");
  await expect(page.locator("#a")).toHaveCSS("width", "60px");
  await expect(page.locator("#a")).toHaveCSS("height", "60px");
  expect(await numericStyle(page, "#a", "fontSize")).toBeCloseTo(30, 1);
  await expect(page.locator("#a-xs")).toHaveCSS("width", "30px");
  await expect(page.locator("#a-xs")).toHaveCSS("height", "30px");
  expect(await numericStyle(page, "#a-xs", "fontSize")).toBeCloseTo(15, 1);

  await expect(page.locator("#after")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#after")).toHaveCSS("width", "50px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .avatar { background: rgb(7 8 9); border-radius: 12px; }
      .avatar[data-initial]::before { color: rgb(10 11 12); }
      .avatar.avatar-xs { font-size: 10px; height: 20px; width: 20px; }
    `,
  );

  await expect(page.locator("#avatar")).toHaveCSS("background-color", "rgb(7, 8, 9)");
  await expect(page.locator("#avatar")).toHaveCSS("border-radius", "12px");
  expect((await initialPseudoStyles(page)).color).toBe("rgb(10, 11, 12)");
  await expect(page.locator("#avatar-xs")).toHaveCSS("width", "20px");
  await expect(page.locator("#avatar-xs")).toHaveCSS("height", "20px");
  expect(await numericStyle(page, "#avatar-xs", "fontSize")).toBeCloseTo(10, 1);
});
