import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

const transparentGif = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

const fixture = `
  <div id="fixture">
    <img id="responsive" class="img-responsive" alt="" width="120" height="60" src="${transparentGif}" />
    <img id="cover" class="img-fit-cover" alt="" width="120" height="60" src="${transparentGif}" />
    <img id="contain" class="img-fit-contain" alt="" width="120" height="60" src="${transparentGif}" />
    <div id="video" class="video-responsive"><iframe id="video-frame" title="video"></iframe></div>
    <div id="video-4-3" class="video-responsive video-responsive-4-3"></div>
    <div id="video-1-1" class="video-responsive video-responsive-1-1"></div>
    <video id="video-tag" class="video-responsive" width="120"></video>
    <figure id="figure" class="figure">
      <figcaption id="caption" class="figure-caption">Caption</figcaption>
    </figure>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; padding: 12px; width: 640px; }
  #fixture #video, #fixture #video-4-3, #fixture #video-1-1 { background: rgb(87 85 217 / 8%); }
`;

let spectraCss: string;

test.beforeAll(async () => {
  spectraCss = await readFile("dist/spectra.css", "utf8");
});

async function render(page: Page, css: string, additionalCss = "") {
  await page.setContent(`<style>${css}\n${fixtureCss}\n${additionalCss}</style>${fixture}`);
}

async function beforeStyles(page: Page, selectors: string[]) {
  return page.evaluate((targets) => {
    const snapshot: Record<string, Record<string, string>> = {};
    for (const selector of targets) {
      const element = document.querySelector(selector);
      if (!element) {
        snapshot[selector] = { missing: "true" };
        continue;
      }
      const style = getComputedStyle(element, "::before");
      snapshot[selector] = {
        content: style.content,
        display: style.display,
        paddingBottom: style.paddingBottom,
      };
    }
    return snapshot;
  }, selectors);
}

test("keeps legacy responsive image and video contracts", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#responsive")).toHaveCSS("display", "block");
  await expect(page.locator("#responsive")).toHaveCSS("max-width", "100%");
  await expect(page.locator("#cover")).toHaveCSS("object-fit", "cover");
  await expect(page.locator("#contain")).toHaveCSS("object-fit", "contain");
  await expect(page.locator("#video")).toHaveCSS("position", "relative");
  await expect(page.locator("#video")).toHaveCSS("overflow", "hidden");
  await expect(page.locator("#video-frame")).toHaveCSS("position", "absolute");
  await expect(page.locator("#video-frame")).toHaveCSS("border-width", "0px");
  await expect(page.locator("#video-tag")).toHaveCSS("max-width", "100%");
  await expect(page.locator("#figure")).toHaveCSS("margin-top", "0px");
  await expect(page.locator("#figure")).toHaveCSS("margin-bottom", "8px");
  await expect(page.locator("#caption")).toHaveCSS("color", "rgb(113, 113, 122)");
  await expect(page.locator("#caption")).toHaveCSS("margin-top", "8px");

  const [base, wide, square] = await Promise.all([
    beforeStyles(page, ["#video"]),
    beforeStyles(page, ["#video-4-3"]),
    beforeStyles(page, ["#video-1-1"]),
  ]);
  const baseRatio = Number.parseFloat(base["#video"].paddingBottom);
  expect(Number.parseFloat(wide["#video-4-3"].paddingBottom) / baseRatio).toBeCloseTo(
    75 / 56.25,
    3,
  );
  expect(Number.parseFloat(square["#video-1-1"].paddingBottom) / baseRatio).toBeCloseTo(
    100 / 56.25,
    3,
  );
});

test("supports global and nested media token overrides", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root { --spectra-space-2: 14px; --spectra-color-text-muted: rgb(1 2 3); }
      .theme-a { --spectra-space-2: 20px; --spectra-color-text-muted: rgb(4 5 6); }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <figure id="global-figure" class="figure"><figcaption id="global-caption" class="figure-caption">c</figcaption></figure>
      <div class="theme-a">
        <figure id="a-figure" class="figure"><figcaption id="a-caption" class="figure-caption">c</figcaption></figure>
      </div>
      <figure id="after-figure" class="figure"><figcaption id="after-caption" class="figure-caption">c</figcaption></figure>
    `;
  });

  await expect(page.locator("#global-figure")).toHaveCSS("margin-bottom", "14px");
  await expect(page.locator("#global-caption")).toHaveCSS("margin-top", "14px");
  await expect(page.locator("#global-caption")).toHaveCSS("color", "rgb(1, 2, 3)");
  await expect(page.locator("#a-figure")).toHaveCSS("margin-bottom", "20px");
  await expect(page.locator("#a-caption")).toHaveCSS("margin-top", "20px");
  await expect(page.locator("#a-caption")).toHaveCSS("color", "rgb(4, 5, 6)");
  await expect(page.locator("#after-figure")).toHaveCSS("margin-bottom", "14px");
  await expect(page.locator("#after-caption")).toHaveCSS("color", "rgb(1, 2, 3)");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .img-responsive { max-width: 50%; }
      .figure .figure-caption { color: rgb(7 8 9); margin-top: 9px; }
    `,
  );

  await expect(page.locator("#responsive")).toHaveCSS("max-width", "50%");
  await expect(page.locator("#caption")).toHaveCSS("color", "rgb(7, 8, 9)");
  await expect(page.locator("#caption")).toHaveCSS("margin-top", "9px");
});
