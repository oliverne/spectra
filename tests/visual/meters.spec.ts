import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <meter id="m-opt" class="meter" value="80" min="0" max="100" low="30" high="70" optimum="90"></meter>
    <meter id="m-sub" class="meter" value="50" min="0" max="100" low="30" high="70" optimum="90"></meter>
    <meter id="m-bad" class="meter" value="15" min="0" max="100" low="30" high="70" optimum="90"></meter>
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

test("keeps meter dimensions, appearance, and radius", async ({ page }) => {
  await render(page, [spectraBase]);

  await expect(page.locator("#m-opt")).toHaveCSS("appearance", "none");
  await expect(page.locator("#m-opt")).toHaveCSS("background-color", "rgb(250, 250, 250)");
  await expect(page.locator("#m-opt")).toHaveCSS("border-radius", "8px");
  await expect(page.locator("#m-opt")).toHaveCSS("display", "block");
  await expect(page.locator("#m-opt")).toHaveCSS("height", "16px");
});

test("binds meter surface and spacing to global and nested tokens", async ({ page }) => {
  await render(
    page,
    [spectraBase],
    `
      :root {
        --spectra-color-background-subtle: rgb(1 2 3);
        --spectra-border-radius: 6px;
        --spectra-space-4: 24px;
      }
      .theme-a {
        --spectra-color-background-subtle: rgb(10 11 12);
        --spectra-border-radius: 10px;
        --spectra-space-4: 32px;
      }
    `,
  );

  await expect(page.locator("#m-opt")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#m-opt")).toHaveCSS("border-radius", "6px");
  await expect(page.locator("#m-opt")).toHaveCSS("height", "24px");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      `<div class="theme-a"><meter id="a-meter" class="meter" value="50" max="100"></meter></div>`,
    );
  });

  await expect(page.locator("#a-meter")).toHaveCSS("background-color", "rgb(10, 11, 12)");
  await expect(page.locator("#a-meter")).toHaveCSS("border-radius", "10px");
  await expect(page.locator("#a-meter")).toHaveCSS("height", "32px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    [spectraBase],
    `
      .meter { background: rgb(20 30 40); height: 22px; }
    `,
  );

  await expect(page.locator("#m-opt")).toHaveCSS("background-color", "rgb(20, 30, 40)");
  await expect(page.locator("#m-opt")).toHaveCSS("height", "22px");
});
