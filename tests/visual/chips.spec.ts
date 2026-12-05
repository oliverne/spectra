import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <span id="chip" class="chip">Crime</span>
    <span id="chip-active" class="chip active">Drama</span>
    <span id="chip-clear" class="chip">Biography<a id="clear" class="btn btn-clear" href="#" aria-label="Close" role="button"></a></span>
    <div id="chip-avatar" class="chip">
      <figure id="chip-avatar-el" class="avatar avatar-sm" data-initial="TS"></figure>
      Tony Stark
    </div>
    <span id="chip-long" class="chip">A very long chip label that should be truncated by the legacy max width</span>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; display: grid; gap: 8px; justify-items: start; padding: 12px; width: 640px; }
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

test("keeps legacy chip layout, active state, avatar, and clear button", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#chip")).toHaveCSS("align-items", "center");
  await expect(page.locator("#chip")).toHaveCSS("background-color", "rgb(244, 244, 245)");
  await expect(page.locator("#chip")).toHaveCSS("border-radius", "9999px");
  await expect(page.locator("#chip")).toHaveCSS("height", "24px");
  await expect(page.locator("#chip")).toHaveCSS("line-height", "16px");
  await expect(page.locator("#chip")).toHaveCSS("margin", "2px");
  await expect(page.locator("#chip")).toHaveCSS("max-width", "320px");
  await expect(page.locator("#chip")).toHaveCSS("overflow", "hidden");
  await expect(page.locator("#chip")).toHaveCSS("padding", "4px 8px");
  await expect(page.locator("#chip")).toHaveCSS("text-decoration-line", "none");
  await expect(page.locator("#chip")).toHaveCSS("text-overflow", "ellipsis");
  await expect(page.locator("#chip")).toHaveCSS("vertical-align", "middle");
  await expect(page.locator("#chip")).toHaveCSS("white-space", "nowrap");
  expect(await numericStyle(page, "#chip", "fontSize")).toBeCloseTo(12, 1);

  await expect(page.locator("#chip-active")).toHaveCSS("background-color", "rgb(24, 24, 27)");
  await expect(page.locator("#chip-active")).toHaveCSS("color", "rgb(250, 250, 250)");

  await expect(page.locator("#chip-avatar-el")).toHaveCSS("margin-left", "-8px");
  await expect(page.locator("#chip-avatar-el")).toHaveCSS("margin-right", "4px");

  await expect(page.locator("#clear")).toHaveCSS("border-radius", "50%");
  await expect(page.locator("#clear")).toHaveCSS("transform", /matrix\(0\.75, 0, 0, 0\.75, 0, 0\)/);

  const longChip = await page.locator("#chip-long").evaluate((element) => ({
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
  }));
  expect(longChip.clientWidth).toBeLessThanOrEqual(320);
  expect(longChip.scrollWidth).toBeGreaterThan(longChip.clientWidth);
});

test("supports global and nested chip token overrides", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-color-background-muted: rgb(1 2 3);
        --spectra-color-primary: rgb(4 5 6);
        --spectra-color-on-accent: rgb(7 8 9);
        --spectra-space-half: 5px;
        --spectra-space-1: 15px;
        --spectra-space-2: 25px;
        --spectra-control-width-sm: 200px;
      }
      .theme-a {
        --spectra-color-background-muted: rgb(20 21 22);
        --spectra-color-primary: rgb(26 27 28);
        --spectra-color-on-accent: rgb(29 30 31);
        --spectra-space-half: 35px;
        --spectra-space-1: 45px;
        --spectra-space-2: 55px;
        --spectra-control-width-sm: 260px;
      }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <span id="global" class="chip">Global</span>
      <span id="global-active" class="chip active">Global active</span>
      <div id="global-avatar" class="chip">
        <figure id="global-avatar-el" class="avatar avatar-sm" data-initial="TS"></figure>
        Global
      </div>
      <div class="theme-a">
        <span id="a" class="chip">Theme A</span>
        <span id="a-active" class="chip active">Theme A active</span>
        <div id="a-avatar" class="chip">
          <figure id="a-avatar-el" class="avatar avatar-sm" data-initial="TS"></figure>
          Theme A
        </div>
      </div>
      <span id="after" class="chip">After</span>
    `;
  });

  await expect(page.locator("#global")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#global")).toHaveCSS("margin", "5px");
  await expect(page.locator("#global")).toHaveCSS("max-width", "200px");
  await expect(page.locator("#global")).toHaveCSS("padding", "15px 25px");
  await expect(page.locator("#global-active")).toHaveCSS("background-color", "rgb(4, 5, 6)");
  await expect(page.locator("#global-active")).toHaveCSS("color", "rgb(7, 8, 9)");
  await expect(page.locator("#global-avatar-el")).toHaveCSS("margin-left", "-25px");
  await expect(page.locator("#global-avatar-el")).toHaveCSS("margin-right", "15px");

  await expect(page.locator("#a")).toHaveCSS("background-color", "rgb(20, 21, 22)");
  await expect(page.locator("#a")).toHaveCSS("margin", "35px");
  await expect(page.locator("#a")).toHaveCSS("max-width", "260px");
  await expect(page.locator("#a")).toHaveCSS("padding", "45px 55px");
  await expect(page.locator("#a-active")).toHaveCSS("background-color", "rgb(26, 27, 28)");
  await expect(page.locator("#a-active")).toHaveCSS("color", "rgb(29, 30, 31)");
  await expect(page.locator("#a-avatar-el")).toHaveCSS("margin-left", "-55px");
  await expect(page.locator("#a-avatar-el")).toHaveCSS("margin-right", "45px");

  await expect(page.locator("#after")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#after")).toHaveCSS("margin", "5px");
  await expect(page.locator("#after")).toHaveCSS("max-width", "200px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .chip { background: rgb(7 8 9); border-radius: 12px; }
      .chip.active { color: rgb(10 11 12); }
      .chip .avatar { margin-left: -3px; }
      .chip .btn-clear { transform: scale(0.5); }
    `,
  );

  await expect(page.locator("#chip")).toHaveCSS("background-color", "rgb(7, 8, 9)");
  await expect(page.locator("#chip")).toHaveCSS("border-radius", "12px");
  await expect(page.locator("#chip-active")).toHaveCSS("color", "rgb(10, 11, 12)");
  await expect(page.locator("#chip-avatar-el")).toHaveCSS("margin-left", "-3px");
  await expect(page.locator("#clear")).toHaveCSS("transform", /matrix\(0\.5, 0, 0, 0\.5, 0, 0\)/);
});
