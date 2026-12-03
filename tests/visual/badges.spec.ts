import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <span id="badge-text" class="badge">Notifications</span>
    <span id="badge-dot" class="badge" data-badge="">Notifications</span>
    <span id="badge-8" class="badge" data-badge="8">Notifications</span>
    <span id="badge-888" class="badge" data-badge="888">Notifications</span>
    <button id="btn-badge" class="btn badge" data-badge="8">Button</button>
    <button id="btn-primary-badge" class="btn btn-primary badge" data-badge="">Button</button>
    <figure id="avatar-badge" class="avatar avatar-lg badge" data-badge="8" data-initial="YZ"></figure>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; display: grid; gap: 24px; justify-items: start; padding: 12px; width: 640px; }
`;

const badgeSelectors = [
  "#badge-text",
  "#badge-dot",
  "#badge-8",
  "#badge-888",
  "#btn-badge",
  "#btn-primary-badge",
  "#avatar-badge",
];

const pseudoProperties = [
  "backgroundColor",
  "backgroundClip",
  "borderRadius",
  "boxShadow",
  "color",
  "content",
  "display",
  "fontSize",
  "height",
  "minWidth",
  "padding",
  "position",
  "right",
  "textAlign",
  "top",
  "transform",
  "whiteSpace",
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

async function badgeStyles(page: Page) {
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
        const pseudo = getComputedStyle(element, "::after");
        snapshot[`${selector}::after`] = Object.fromEntries(
          properties.map((property) => [property, pseudo[property as never] as string]),
        );
      }
      return snapshot;
    },
    { targets: badgeSelectors, properties: pseudoProperties },
  );
}

async function badgePseudo(page: Page, selector: string): Promise<Record<string, string>> {
  return page.evaluate((target) => {
    const element = document.querySelector(target);
    if (!element) return { missing: "true" };
    const style = getComputedStyle(element, "::after");
    return {
      backgroundColor: style.backgroundColor,
      borderRadius: style.borderRadius,
      boxShadow: style.boxShadow,
      color: style.color,
      content: style.content,
      display: style.display,
      fontSize: style.fontSize,
      height: style.height,
      minWidth: style.minWidth,
      padding: style.padding,
      position: style.position,
      right: style.right,
      textAlign: style.textAlign,
      top: style.top,
      transform: style.transform,
      whiteSpace: style.whiteSpace,
      width: style.width,
      zIndex: style.zIndex,
    };
  }, selector);
}

async function numericPseudoStyle(page: Page, selector: string, property: string) {
  return page.evaluate(
    ({ target, name }) => {
      const element = document.querySelector(target);
      if (!element) return Number.NaN;
      return Number.parseFloat(getComputedStyle(element, "::after")[name as never] as string);
    },
    { target: selector, name: property },
  );
}

async function withTwoPages(browser: Browser) {
  const context = await browser.newContext({ viewport: { width: 960, height: 900 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy badge computed styles and representative pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser);

  expect(await badgeStyles(spectra)).toEqual(await badgeStyles(legacy));

  const [legacyScreenshot, spectraScreenshot] = await Promise.all([
    legacy.locator("#fixture").screenshot(),
    spectra.locator("#fixture").screenshot(),
  ]);
  expect(spectraScreenshot).toEqual(legacyScreenshot);
  await context.close();
});

test("keeps legacy badge dots, counts, and overlay positions", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#badge-text")).toHaveCSS("position", "relative");
  await expect(page.locator("#badge-text")).toHaveCSS("white-space", "nowrap");

  expect(await badgePseudo(page, "#badge-dot")).toMatchObject({
    backgroundColor: "rgb(87, 85, 217)",
    borderRadius: "10px",
    display: "inline-block",
    height: "6px",
    minWidth: "6px",
    padding: "0px",
    width: "6px",
  });
  expect((await badgePseudo(page, "#badge-dot")).content).toBe('""');
  expect((await badgePseudo(page, "#badge-dot")).boxShadow).toContain("rgb(255, 255, 255)");

  expect(await badgePseudo(page, "#badge-8")).toMatchObject({
    backgroundColor: "rgb(87, 85, 217)",
    borderRadius: "10px",
    color: "rgb(255, 255, 255)",
    content: '"8"',
    fontSize: "14px",
    height: "18px",
    minWidth: "18px",
    padding: "2px 4px",
    textAlign: "center",
    whiteSpace: "nowrap",
  });
  expect((await badgePseudo(page, "#badge-8")).transform).toMatch(
    /^matrix\(1, 0, 0, 1, -1, -10\)$/,
  );
  expect((await badgePseudo(page, "#badge-888")).content).toBe('"888"');

  expect(await badgePseudo(page, "#btn-badge")).toMatchObject({
    position: "absolute",
    top: "0px",
    right: "0px",
  });

  expect(await badgePseudo(page, "#avatar-badge")).toMatchObject({
    content: '"8"',
    position: "absolute",
    zIndex: "100",
  });
  expect(await numericPseudoStyle(page, "#avatar-badge", "top")).toBeCloseTo(7.0272, 1);
  expect(await numericPseudoStyle(page, "#avatar-badge", "right")).toBeCloseTo(7.0272, 1);
});

test("supports global and nested badge token overrides", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-color-primary: rgb(1 2 3);
        --spectra-color-on-accent: rgb(4 5 6);
        --spectra-color-background: rgb(7 8 9);
        --spectra-font-size-sm: 9px;
      }
      .theme-a {
        --spectra-color-primary: rgb(20 21 22);
        --spectra-color-on-accent: rgb(23 24 25);
        --spectra-color-background: rgb(26 27 28);
        --spectra-font-size-sm: 11px;
      }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <span id="global-badge" class="badge" data-badge="8">Global</span>
      <div class="theme-a">
        <span id="a-badge" class="badge" data-badge="8">Theme A</span>
      </div>
      <span id="after-badge" class="badge" data-badge="8">After</span>
    `;
  });

  expect(await badgePseudo(page, "#global-badge")).toMatchObject({
    backgroundColor: "rgb(1, 2, 3)",
    color: "rgb(4, 5, 6)",
    fontSize: "9px",
  });
  expect((await badgePseudo(page, "#global-badge")).boxShadow).toContain("rgb(7, 8, 9)");

  expect(await badgePseudo(page, "#a-badge")).toMatchObject({
    backgroundColor: "rgb(20, 21, 22)",
    color: "rgb(23, 24, 25)",
    fontSize: "11px",
  });
  expect((await badgePseudo(page, "#a-badge")).boxShadow).toContain("rgb(26, 27, 28)");

  expect(await badgePseudo(page, "#after-badge")).toMatchObject({
    backgroundColor: "rgb(1, 2, 3)",
    fontSize: "9px",
  });
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .badge[data-badge]::after { background: rgb(7 8 9); border-radius: 11px; color: rgb(10 11 12); }
      .badge.btn::after { top: 4px; }
    `,
  );

  expect(await badgePseudo(page, "#badge-8")).toMatchObject({
    backgroundColor: "rgb(7, 8, 9)",
    borderRadius: "11px",
    color: "rgb(10, 11, 12)",
  });
  expect((await badgePseudo(page, "#btn-badge")).top).toBe("4px");
});
