import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <ul id="pagination" class="pagination">
      <li id="page-prev" class="page-item page-prev">
        <a id="prev-link" href="#pagination">
          <div id="prev-subtitle" class="page-item-subtitle">Previous</div>
          <div id="prev-title" class="page-item-title">Getting started</div>
        </a>
      </li>
      <li id="page-1" class="page-item"><a id="link-1" href="#pagination">1</a></li>
      <li id="page-gap" class="page-item"><span id="gap">...</span></li>
      <li id="page-active" class="page-item active"><a id="active-link" href="#pagination">5</a></li>
      <li id="page-disabled" class="page-item disabled">
        <a id="disabled-link" href="#pagination" tabindex="-1">6</a>
      </li>
      <li id="page-next" class="page-item page-next">
        <a id="next-link" href="#pagination">
          <div id="next-subtitle" class="page-item-subtitle">Next</div>
          <div id="next-title" class="page-item-title">Layout</div>
        </a>
      </li>
    </ul>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; padding: 12px; width: 720px; }
`;

let spectraCss: string;

test.beforeAll(async () => {
  spectraCss = await readFile("dist/spectra.css", "utf8");
});

async function render(page: Page, css: string, additionalCss = "") {
  await page.setContent(`<style>${css}\n${fixtureCss}\n${additionalCss}</style>${fixture}`);
}

test("keeps legacy page items, active and disabled states, and prev/next", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#pagination")).toHaveCSS("display", "flex");
  await expect(page.locator("#pagination")).toHaveCSS("list-style-type", "none");
  await expect(page.locator("#pagination")).toHaveCSS("margin", "4px 0px");
  await expect(page.locator("#pagination")).toHaveCSS("padding", "4px 0px");

  await expect(page.locator("#page-1")).toHaveCSS("margin", "4px 2px");

  await expect(page.locator("#gap")).toHaveCSS("display", "inline-block");
  await expect(page.locator("#gap")).toHaveCSS("padding", "4px");

  await expect(page.locator("#link-1")).toHaveCSS("border-radius", "8px");
  await expect(page.locator("#link-1")).toHaveCSS("display", "inline-block");
  await expect(page.locator("#link-1")).toHaveCSS("padding", "4px 8px");
  await expect(page.locator("#link-1")).toHaveCSS("text-decoration-line", "none");

  await page.locator("#link-1").hover();
  await expect(page.locator("#link-1")).toHaveCSS("color", "rgb(24, 24, 27)");

  await expect(page.locator("#active-link")).toHaveCSS("background-color", "rgb(24, 24, 27)");
  await expect(page.locator("#active-link")).toHaveCSS("color", "rgb(250, 250, 250)");

  await expect(page.locator("#disabled-link")).toHaveCSS("cursor", "default");
  await expect(page.locator("#disabled-link")).toHaveCSS("opacity", "0.5");
  await expect(page.locator("#disabled-link")).toHaveCSS("pointer-events", "none");

  await expect(page.locator("#page-prev")).toHaveCSS("flex-grow", "1");
  await expect(page.locator("#page-prev")).toHaveCSS("flex-shrink", "0");
  await expect(page.locator("#page-prev")).toHaveCSS("flex-basis", "50%");
  await expect(page.locator("#page-next")).toHaveCSS("flex-basis", "50%");
  await expect(page.locator("#page-next")).toHaveCSS("text-align", "right");

  await expect(page.locator("#prev-title")).toHaveCSS("margin", "0px");
  await expect(page.locator("#prev-subtitle")).toHaveCSS("margin", "0px");
  await expect(page.locator("#prev-subtitle")).toHaveCSS("opacity", "0.5");
});

test("supports global and nested pagination token overrides", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-color-primary: rgb(1 2 3);
        --spectra-color-on-accent: rgb(4 5 6);
        --spectra-border-radius: 7px;
        --spectra-space-1: 5px;
        --spectra-space-2: 9px;
      }
      .theme-a {
        --spectra-color-primary: rgb(20 21 22);
        --spectra-color-on-accent: rgb(23 24 25);
        --spectra-border-radius: 13px;
        --spectra-space-1: 15px;
        --spectra-space-2: 25px;
      }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <ul id="global" class="pagination">
        <li class="page-item"><a id="global-link" href="#pagination">1</a></li>
        <li class="page-item"><span id="global-gap">...</span></li>
        <li class="page-item active"><a id="global-active" href="#pagination">2</a></li>
        <li class="page-item page-next"><a id="global-next" href="#pagination">Next</a></li>
      </ul>
      <div class="theme-a">
        <ul id="a" class="pagination">
          <li class="page-item"><a id="a-link" href="#pagination">1</a></li>
          <li class="page-item"><span id="a-gap">...</span></li>
          <li class="page-item active"><a id="a-active" href="#pagination">2</a></li>
          <li class="page-item page-next"><a id="a-next" href="#pagination">Next</a></li>
        </ul>
      </div>
      <ul id="after" class="pagination">
        <li class="page-item"><a id="after-link" href="#pagination">1</a></li>
      </ul>
    `;
  });

  await expect(page.locator("#global-link")).toHaveCSS("border-radius", "7px");
  await expect(page.locator("#global-link")).toHaveCSS("padding", "5px 9px");
  await expect(page.locator("#global-gap")).toHaveCSS("padding", "5px");
  await expect(page.locator("#global-active")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#global-active")).toHaveCSS("color", "rgb(4, 5, 6)");

  await expect(page.locator("#a-link")).toHaveCSS("border-radius", "13px");
  await expect(page.locator("#a-link")).toHaveCSS("padding", "15px 25px");
  await expect(page.locator("#a-gap")).toHaveCSS("padding", "15px");
  await expect(page.locator("#a-active")).toHaveCSS("background-color", "rgb(20, 21, 22)");
  await expect(page.locator("#a-active")).toHaveCSS("color", "rgb(23, 24, 25)");

  await expect(page.locator("#after-link")).toHaveCSS("border-radius", "7px");
  await expect(page.locator("#after-link")).toHaveCSS("padding", "5px 9px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .pagination .page-item a { border-radius: 9px; }
      .pagination .page-item.active a { background: rgb(7 8 9); color: rgb(10 11 12); }
      .pagination .page-item.disabled a { opacity: 0.25; }
    `,
  );

  await expect(page.locator("#link-1")).toHaveCSS("border-radius", "9px");
  await expect(page.locator("#active-link")).toHaveCSS("background-color", "rgb(7, 8, 9)");
  await expect(page.locator("#active-link")).toHaveCSS("color", "rgb(10, 11, 12)");
  await expect(page.locator("#disabled-link")).toHaveCSS("opacity", "0.25");
});
