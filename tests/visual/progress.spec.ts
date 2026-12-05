import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <progress id="p-det" class="progress" value="40" max="100"></progress>
    <progress id="p-ind" class="progress" max="100"></progress>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; display: grid; gap: 12px; padding: 12px; width: 320px; }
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

test("keeps determinate and indeterminate animation state", async ({ page }) => {
  await render(page, [spectraBase]);

  await expect(page.locator("#p-det")).toHaveCSS("appearance", "none");
  await expect(page.locator("#p-det")).toHaveCSS("background-color", "rgb(244, 244, 245)");
  await expect(page.locator("#p-det")).toHaveCSS("color", "rgb(24, 24, 27)");
  await expect(page.locator("#p-det")).toHaveCSS("height", "4px");
  await expect(page.locator("#p-det")).toHaveCSS("animation-name", "none");

  await expect(page.locator("#p-ind")).toHaveCSS("animation-name", "progress-indeterminate");
  await expect(page.locator("#p-ind")).toHaveCSS("animation-duration", "1.5s");
  await expect(page.locator("#p-ind")).toHaveCSS("animation-iteration-count", "infinite");
});

test("binds progress colors and spacing to global and nested tokens", async ({ page }) => {
  await render(
    page,
    [spectraBase],
    `
      :root {
        --spectra-color-background-muted: rgb(1 2 3);
        --spectra-color-primary: rgb(4 5 6);
        --spectra-space-1: 10px;
      }
      .theme-a {
        --spectra-color-background-muted: rgb(10 11 12);
        --spectra-color-primary: rgb(13 14 15);
        --spectra-space-1: 14px;
      }
    `,
  );

  await expect(page.locator("#p-det")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#p-det")).toHaveCSS("color", "rgb(4, 5, 6)");
  await expect(page.locator("#p-det")).toHaveCSS("height", "10px");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      `<div class="theme-a"><progress id="a-progress" class="progress" value="50" max="100"></progress></div>`,
    );
  });

  await expect(page.locator("#a-progress")).toHaveCSS("background-color", "rgb(10, 11, 12)");
  await expect(page.locator("#a-progress")).toHaveCSS("color", "rgb(13, 14, 15)");
  await expect(page.locator("#a-progress")).toHaveCSS("height", "14px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    [spectraBase],
    `
      .progress { background: rgb(20 30 40); height: 12px; }
    `,
  );

  await expect(page.locator("#p-det")).toHaveCSS("background-color", "rgb(20, 30, 40)");
  await expect(page.locator("#p-det")).toHaveCSS("height", "12px");
});
