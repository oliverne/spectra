import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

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

let spectraRtl: string;

test.beforeAll(async () => {
  spectraRtl = await readFile("dist/spectra-rtl.css", "utf8");
});

async function render(page: Page, css: string, additionalCss = "") {
  await page.setContent(`<style>${css}\n${fixtureCss}\n${additionalCss}</style>${fixture}`);
}

test("aligns tables to the right in RTL", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 600 });
  await render(page, spectraRtl);

  await expect(page.locator("#rtl-table")).toHaveCSS("text-align", "right");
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
