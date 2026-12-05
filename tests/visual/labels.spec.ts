import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <span id="label" class="label">default label</span>
    <span id="rounded" class="label label-rounded">rounded label</span>
    <span id="rounded-primary" class="label label-rounded label-primary">rounded primary</span>
    <span id="primary" class="label label-primary">primary</span>
    <span id="secondary" class="label label-secondary">secondary</span>
    <span id="success" class="label label-success">success</span>
    <span id="warning" class="label label-warning">warning</span>
    <span id="error" class="label label-error">error</span>
    <small id="small" class="label">small label</small>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; padding: 12px; width: 640px; }
  #fixture .label { margin: 0 4px 4px 0; }
`;

let spectraCss: string;

test.beforeAll(async () => {
  spectraCss = await readFile("dist/spectra.css", "utf8");
});

async function render(page: Page, css: string, additionalCss = "") {
  await page.setContent(`<style>${css}\n${fixtureCss}\n${additionalCss}</style>${fixture}`);
}

async function numericStyle(page: Page, selector: string, property: string) {
  return page
    .locator(selector)
    .evaluate(
      (element, name) => Number.parseFloat(getComputedStyle(element)[name as never] as string),
      property,
    );
}

test("keeps legacy label variants and size inheritance", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#label")).toHaveCSS("display", "inline-block");
  await expect(page.locator("#label")).toHaveCSS("background-color", "rgb(244, 244, 245)");
  await expect(page.locator("#label")).toHaveCSS("color", "rgb(39, 39, 42)");
  await expect(page.locator("#label")).toHaveCSS("border-radius", "8px");
  await expect(page.locator("#label")).toHaveCSS("padding", "2px 8px");
  await expect(page.locator("#label")).toHaveCSS("line-height", "15px");

  await expect(page.locator("#rounded")).toHaveCSS("border-radius", "9999px");
  await expect(page.locator("#rounded")).toHaveCSS("padding-left", "8px");
  await expect(page.locator("#rounded")).toHaveCSS("padding-right", "8px");
  await expect(page.locator("#rounded-primary")).toHaveCSS("background-color", "rgb(24, 24, 27)");
  await expect(page.locator("#rounded-primary")).toHaveCSS("border-radius", "9999px");

  await expect(page.locator("#primary")).toHaveCSS("background-color", "rgb(24, 24, 27)");
  await expect(page.locator("#primary")).toHaveCSS("color", "rgb(250, 250, 250)");
  await expect(page.locator("#secondary")).toHaveCSS("background-color", "rgb(244, 244, 245)");
  await expect(page.locator("#secondary")).toHaveCSS("color", "rgb(24, 24, 27)");
  await expect(page.locator("#success")).toHaveCSS("background-color", "rgb(22, 163, 74)");
  await expect(page.locator("#warning")).toHaveCSS("background-color", "rgb(217, 119, 6)");
  await expect(page.locator("#error")).toHaveCSS("background-color", "rgb(220, 38, 38)");
  await expect(page.locator("#warning")).toHaveCSS("color", "rgb(250, 250, 250)");

  expect(await numericStyle(page, "#label", "fontSize")).toBeCloseTo(12, 1);
  expect(await numericStyle(page, "#small", "fontSize")).toBeCloseTo(12, 1);
});

test("supports global and nested label token overrides", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-color-background-muted: rgb(1 2 3);
        --spectra-color-text-soft: rgb(4 5 6);
        --spectra-color-primary: rgb(7 8 9);
        --spectra-color-on-accent: rgb(10 11 12);
        --spectra-space-half: 5px;
        --spectra-space-1: 15px;
        --spectra-space-2: 25px;
      }
      .theme-a {
        --spectra-color-background-muted: rgb(20 21 22);
        --spectra-color-text-soft: rgb(23 24 25);
        --spectra-color-primary: rgb(26 27 28);
        --spectra-color-on-accent: rgb(29 30 31);
        --spectra-space-half: 35px;
        --spectra-space-1: 45px;
        --spectra-space-2: 55px;
      }
      #fixture { display: grid; gap: 4px; justify-items: start; }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <span id="global" class="label">Global</span>
      <span id="global-rounded" class="label label-rounded">Global rounded</span>
      <div class="theme-a">
        <span id="a" class="label">Theme A</span>
        <span id="a-primary" class="label label-primary">Theme A primary</span>
      </div>
      <span id="after" class="label">After</span>
    `;
  });

  await expect(page.locator("#global")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#global")).toHaveCSS("color", "rgb(4, 5, 6)");
  await expect(page.locator("#global")).toHaveCSS("padding", "5px 25px");
  await expect(page.locator("#global-rounded")).toHaveCSS("padding-left", "25px");

  await expect(page.locator("#a")).toHaveCSS("background-color", "rgb(20, 21, 22)");
  await expect(page.locator("#a")).toHaveCSS("color", "rgb(23, 24, 25)");
  await expect(page.locator("#a")).toHaveCSS("padding", "35px 55px");
  await expect(page.locator("#a-primary")).toHaveCSS("background-color", "rgb(26, 27, 28)");
  await expect(page.locator("#a-primary")).toHaveCSS("color", "rgb(29, 30, 31)");

  await expect(page.locator("#after")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#after")).toHaveCSS("padding", "5px 25px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .label { background: rgb(7 8 9); color: rgb(10 11 12); }
      .label.label-rounded { border-radius: 12px; }
    `,
  );

  await expect(page.locator("#label")).toHaveCSS("background-color", "rgb(7, 8, 9)");
  await expect(page.locator("#label")).toHaveCSS("color", "rgb(10, 11, 12)");
  await expect(page.locator("#rounded")).toHaveCSS("border-radius", "12px");
});
