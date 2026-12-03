import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <div id="tl" class="timeline">
      <div id="tl-item-1" class="timeline-item">
        <div class="timeline-left">
          <a id="tl-icon-sm" class="timeline-icon" href="#tl"></a>
        </div>
        <div id="tl-content-1" class="timeline-content">Step 1</div>
      </div>
      <div id="tl-item-2" class="timeline-item">
        <div class="timeline-left">
          <a id="tl-icon-lg" class="timeline-icon icon-lg" href="#tl">2</a>
        </div>
        <div id="tl-content-2" class="timeline-content">Step 2</div>
      </div>
    </div>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; padding: 12px; width: 320px; }
`;

const timelineSelectors = [
  "#tl-item-1",
  "#tl-icon-sm",
  "#tl-content-1",
  "#tl-item-2",
  "#tl-icon-lg",
  "#tl-content-2",
];

const styleProperties = [
  "alignItems",
  "backgroundColor",
  "borderRadius",
  "color",
  "display",
  "height",
  "justifyContent",
  "lineHeight",
  "marginBottom",
  "paddingLeft",
  "position",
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

async function timelineStyles(page: Page) {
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
    { targets: timelineSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser, legacyCss: string[], spectraCss: string[]) {
  const context = await browser.newContext({ viewport: { width: 480, height: 320 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy timeline computed styles and pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(
    browser,
    [legacyBase, legacyBundle],
    [spectraBase, spectraBundle],
  );

  expect(await timelineStyles(spectra)).toEqual(await timelineStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("renders the experimentals bundle standalone like the legacy bundle", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser, [legacyBundle], [spectraBundle]);

  expect(await timelineStyles(spectra)).toEqual(await timelineStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("keeps connector left 11px and icon-lg variant", async ({ page }) => {
  await render(page, [spectraBase, spectraBundle]);

  const connectorLeft = await page
    .locator("#tl-item-1")
    .evaluate((el) => getComputedStyle(el, "::before").left);
  expect(connectorLeft).toBe("11px");

  await expect(page.locator("#tl-icon-lg")).toHaveCSS("background-color", "rgb(87, 85, 217)");
  await expect(page.locator("#tl-icon-lg")).toHaveCSS("line-height", "24px");

  const lgBeforeContent = await page
    .locator("#tl-icon-lg")
    .evaluate((el) => getComputedStyle(el, "::before").content);
  expect(lgBeforeContent).toBe("none");
});

test("binds timeline colors and spacing to global and nested tokens", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      :root {
        --spectra-color-primary: rgb(1 2 3);
        --spectra-space-4: 22px;
      }
      .theme-a {
        --spectra-color-primary: rgb(10 11 12);
        --spectra-space-4: 30px;
      }
    `,
  );

  await expect(page.locator("#tl-icon-lg")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#tl-content-1")).toHaveCSS("padding-left", "22px");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      `<div class="theme-a">
        <div class="timeline">
          <div class="timeline-item">
            <div class="timeline-left"><a id="a-icon" class="timeline-icon icon-lg" href="#a">A</a></div>
            <div id="a-content" class="timeline-content">A</div>
          </div>
        </div>
      </div>`,
    );
  });

  await expect(page.locator("#a-icon")).toHaveCSS("background-color", "rgb(10, 11, 12)");
  await expect(page.locator("#a-content")).toHaveCSS("padding-left", "30px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      .timeline .timeline-item { margin-bottom: 40px; }
      .timeline .timeline-item .timeline-icon.icon-lg { background: rgb(20 30 40); }
    `,
  );

  await expect(page.locator("#tl-item-1")).toHaveCSS("margin-bottom", "40px");
  await expect(page.locator("#tl-icon-lg")).toHaveCSS("background-color", "rgb(20, 30, 40)");
});
