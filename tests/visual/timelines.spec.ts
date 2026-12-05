import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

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

let spectraBase: string;

test.beforeAll(async () => {
  spectraBase = await readFile("dist/spectra.css", "utf8");
});

async function render(page: Page, css: string[], additionalCss = "") {
  await page.setContent(
    `<style>${css.join("\n")}\n${fixtureCss}\n${additionalCss}</style>${fixture}`,
  );
}

test("keeps connector left 11px and icon-lg variant", async ({ page }) => {
  await render(page, [spectraBase]);

  const connectorLeft = await page
    .locator("#tl-item-1")
    .evaluate((el) => getComputedStyle(el, "::before").left);
  expect(connectorLeft).toBe("11px");

  await expect(page.locator("#tl-icon-lg")).toHaveCSS("background-color", "rgb(24, 24, 27)");
  await expect(page.locator("#tl-icon-lg")).toHaveCSS("line-height", "20px");

  const lgBeforeContent = await page
    .locator("#tl-icon-lg")
    .evaluate((el) => getComputedStyle(el, "::before").content);
  expect(lgBeforeContent).toBe("none");
});

test("binds timeline colors and spacing to global and nested tokens", async ({ page }) => {
  await render(
    page,
    [spectraBase],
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
    [spectraBase],
    `
      .timeline .timeline-item { margin-bottom: 40px; }
      .timeline .timeline-item .timeline-icon.icon-lg { background: rgb(20 30 40); }
    `,
  );

  await expect(page.locator("#tl-item-1")).toHaveCSS("margin-bottom", "40px");
  await expect(page.locator("#tl-icon-lg")).toHaveCSS("background-color", "rgb(20, 30, 40)");
});
