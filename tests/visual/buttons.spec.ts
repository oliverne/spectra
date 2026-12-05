import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <button class="btn">Default</button>
    <button class="btn btn-primary">Primary</button>
    <button class="btn btn-success">Success</button>
    <button class="btn btn-error">Error</button>
    <button class="btn active">Active</button>
    <button class="btn" disabled>Disabled</button>
    <button class="btn btn-sm">Small</button>
    <button class="btn btn-lg">Large</button>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; box-sizing: border-box; padding: 20px; width: 720px; }
  #fixture .btn { margin: 4px; transition: none !important; }
`;

let spectraCss: string;

test.beforeAll(async () => {
  spectraCss = await readFile("dist/spectra.css", "utf8");
});

async function render(page: Page, css: string, additionalCss = "") {
  await page.setContent(`<style>${css}\n${fixtureCss}\n${additionalCss}</style>${fixture}`);
}

test("applies shadcn/ui-inspired button sizes, neutral colors, and radius", async ({ page }) => {
  await render(page, spectraCss);

  const defaultBtn = page.locator(".btn:not([class*=btn-]):not(.active):not([disabled])");
  await expect(defaultBtn).toHaveCSS("height", "36px");
  await expect(defaultBtn).toHaveCSS("border-radius", "8px");
  await expect(defaultBtn).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(defaultBtn).toHaveCSS("border-top-color", "rgb(228, 228, 231)");
  await expect(defaultBtn).toHaveCSS("color", "rgb(9, 9, 11)");
  await expect(defaultBtn).toHaveCSS("font-weight", "500");

  await expect(page.locator(".btn-primary")).toHaveCSS("background-color", "rgb(24, 24, 27)");
  await expect(page.locator(".btn-primary")).toHaveCSS("color", "rgb(250, 250, 250)");
  await expect(page.locator(".btn-success")).toHaveCSS("background-color", "rgb(22, 163, 74)");
  await expect(page.locator(".btn-error")).toHaveCSS("background-color", "rgb(220, 38, 38)");
  await expect(page.locator(".btn[disabled]")).toHaveCSS("opacity", "0.5");
  await expect(page.locator(".btn-sm")).toHaveCSS("height", "32px");
  await expect(page.locator(".btn-lg")).toHaveCSS("height", "40px");
});

test("supports hover and focus ring states", async ({ page }) => {
  await render(page, spectraCss);

  await page.locator(".btn-primary").hover();
  await expect(page.locator(".btn-primary")).toHaveCSS("background-color", "rgb(39, 39, 42)");

  await page.locator(".btn-success").focus();
  await expect(page.locator(".btn-success")).toHaveCSS("background-color", "rgb(21, 128, 61)");
  const shadow = await page
    .locator(".btn-success")
    .evaluate((el) => getComputedStyle(el).boxShadow);
  expect(shadow).not.toBe("none");
});

test("supports global and isolated container token overrides", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root { --spectra-color-primary: #123456; --spectra-space-2: 9px; }
      #fixture { display: grid; }
      .theme-a { --spectra-color-primary: #a00000; --spectra-space-2: 11px; }
      .theme-b { --spectra-color-primary: #006000; --spectra-space-2: 13px; }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <button id="global" class="btn btn-primary">Global</button>
      <div class="theme-a"><button id="a" class="btn btn-primary">A</button></div>
      <div class="theme-b"><button id="b" class="btn btn-primary">B</button></div>
      <button id="after" class="btn btn-primary">After</button>
    `;
  });

  await expect(page.locator("#global")).toHaveCSS("background-color", "rgb(18, 52, 86)");
  await expect(page.locator("#global")).toHaveCSS("gap", "9px");
  await expect(page.locator("#a")).toHaveCSS("background-color", "rgb(160, 0, 0)");
  await expect(page.locator("#a")).toHaveCSS("gap", "11px");
  await expect(page.locator("#b")).toHaveCSS("background-color", "rgb(0, 96, 0)");
  await expect(page.locator("#b")).toHaveCSS("gap", "13px");
  await expect(page.locator("#after")).toHaveCSS("background-color", "rgb(18, 52, 86)");
  await expect(page.locator("#after")).toHaveCSS("gap", "9px");
});

test("preserves a later external override", async ({ page }) => {
  await render(page, spectraCss, ".btn { background: rgb(1 2 3); color: rgb(4 5 6); }");
  await expect(page.locator(".btn").first()).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator(".btn").first()).toHaveCSS("color", "rgb(4, 5, 6)");
});
