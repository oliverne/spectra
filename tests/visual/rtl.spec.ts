import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <table id="rtl-table" class="table">
      <thead>
        <tr><th id="rtl-th">Name</th><th>Role</th></tr>
      </thead>
      <tbody>
        <tr><td id="rtl-td">Spectra</td><td>CSS</td></tr>
      </tbody>
    </table>

    <div id="rtl-oc" class="off-canvas" style="height: 120px;">
      <a id="rtl-oc-toggle" class="off-canvas-toggle btn btn-primary" href="#rtl-oc-sidebar">Menu</a>
      <div id="rtl-oc-sidebar" class="off-canvas-sidebar">Sidebar</div>
      <a id="rtl-oc-overlay" class="off-canvas-overlay" href="#close"></a>
      <div id="rtl-oc-content" class="off-canvas-content">Content</div>
    </div>

    <div id="rtl-utils" class="clearfix">
      <div id="u-text-left" class="text-left">Left</div>
      <div id="u-float-left" class="float-left ml-2 mr-2 pl-2 pr-2">Float</div>
    </div>

    <div id="rtl-timeline" class="timeline">
      <div id="rtl-tl-item" class="timeline-item">
        <div class="timeline-left"><span class="timeline-icon"></span></div>
        <div class="timeline-content">Item</div>
      </div>
    </div>

    <i id="rtl-no-icon" class="icon icon-arrow-up"></i>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; padding: 12px; width: 100%; }
`;

const rtlSelectors = [
  "#rtl-table",
  "#rtl-th",
  "#rtl-td",
  "#rtl-oc-toggle",
  "#rtl-oc-sidebar",
  "#u-text-left",
  "#u-float-left",
];

const styleProperties = [
  "float",
  "left",
  "marginLeft",
  "marginRight",
  "paddingLeft",
  "paddingRight",
  "right",
  "textAlign",
  "transform",
  "width",
];

let legacyRtl: string;
let spectraRtl: string;

test.beforeAll(async () => {
  [legacyRtl, spectraRtl] = await Promise.all([
    readFile("tests/fixtures/legacy/spectre-rtl.css", "utf8"),
    readFile("build/phase-01/spectra-rtl.css", "utf8"),
  ]);
});

async function render(page: Page, css: string, additionalCss = "") {
  await page.setContent(`<style>${css}\n${fixtureCss}\n${additionalCss}</style>${fixture}`);
}

async function rtlStyles(page: Page) {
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
    { targets: rtlSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser) {
  const context = await browser.newContext({ viewport: { width: 800, height: 600 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyRtl), render(spectra, spectraRtl)]);
  return { context, legacy, spectra };
}

test("matches legacy spectre-rtl computed styles and pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser);

  expect(await rtlStyles(spectra)).toEqual(await rtlStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot({ animations: "disabled" })).toEqual(
    await legacy.locator("#fixture").screenshot({ animations: "disabled" }),
  );

  // Also check open off-canvas parity
  await Promise.all([
    legacy.locator("#rtl-oc-sidebar").evaluate((el) => el.classList.add("active")),
    spectra.locator("#rtl-oc-sidebar").evaluate((el) => el.classList.add("active")),
  ]);
  expect(await rtlStyles(spectra)).toEqual(await rtlStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot({ animations: "disabled" })).toEqual(
    await legacy.locator("#fixture").screenshot({ animations: "disabled" }),
  );
  await context.close();
});

test("aligns tables to the right in RTL", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 600 });
  await render(page, spectraRtl);

  await expect(page.locator("#rtl-table")).toHaveCSS("text-align", "right");
});

test("positions off-canvas toggle and sidebar on the right without viewport stretch", async ({
  page,
}) => {
  await page.setViewportSize({ width: 800, height: 600 });
  await render(page, spectraRtl);

  await expect(page.locator("#rtl-oc-toggle")).toHaveCSS("right", "8px");
  const toggleMetrics = await page.evaluate(() => {
    const oc = document.querySelector("#rtl-oc") as HTMLElement;
    const toggle = document.querySelector("#rtl-oc-toggle") as HTMLElement;
    const ocRect = oc.getBoundingClientRect();
    const toggleRect = toggle.getBoundingClientRect();
    return {
      containerRight: ocRect.right,
      toggleRight: toggleRect.right,
      toggleWidth: toggleRect.width,
    };
  });
  expect(toggleMetrics.toggleRight).toBeCloseTo(toggleMetrics.containerRight - 8, 1);
  expect(toggleMetrics.toggleWidth).toBeLessThan(120);

  const closedMetrics = await page.locator("#rtl-oc-sidebar").evaluate((el) => ({
    clientWidth: el.clientWidth,
    rectLeft: el.getBoundingClientRect().left,
  }));
  expect(closedMetrics.clientWidth).toBe(200);
  expect(closedMetrics.rectLeft).toBeGreaterThanOrEqual(800);

  await page.locator("#rtl-oc-sidebar").evaluate((el) => el.classList.add("active"));
  await expect(page.locator("#rtl-oc-sidebar")).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
  const openMetrics = await page.locator("#rtl-oc-sidebar").evaluate((el) => ({
    clientWidth: el.clientWidth,
    rectRight: el.getBoundingClientRect().right,
  }));
  expect(openMetrics.clientWidth).toBe(200);
  expect(openMetrics.rectRight).toBe(800);
});

test("preserves physical utility directions in RTL", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 600 });
  await render(page, spectraRtl);

  await expect(page.locator("#u-text-left")).toHaveCSS("text-align", "left");
  await expect(page.locator("#u-float-left")).toHaveCSS("float", "left");
  await expect(page.locator("#u-float-left")).toHaveCSS("margin-left", "8px");
  await expect(page.locator("#u-float-left")).toHaveCSS("margin-right", "8px");
  await expect(page.locator("#u-float-left")).toHaveCSS("padding-left", "8px");
  await expect(page.locator("#u-float-left")).toHaveCSS("padding-right", "8px");
});

test("keeps non-goals unchanged: timeline left 11px and no icons in RTL bundle", async ({
  page,
}) => {
  await page.setViewportSize({ width: 800, height: 600 });
  await render(page, spectraRtl);

  const timelineLeft = await page
    .locator("#rtl-tl-item")
    .evaluate((el) => getComputedStyle(el, "::before").left);
  expect(timelineLeft).toBe("11px");

  const iconBorderTop = await page
    .locator("#rtl-no-icon")
    .evaluate((el) => getComputedStyle(el, "::before").borderTopWidth);
  expect(iconBorderTop).toBe("0px");
});
