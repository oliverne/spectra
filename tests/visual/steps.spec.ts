import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <ul id="step" class="step">
      <li id="step-1" class="step-item"><a id="step-link-1" href="#steps">Step 1</a></li>
      <li id="step-2" class="step-item active"><a id="step-link-2" href="#steps">Step 2</a></li>
      <li id="step-3" class="step-item"><a id="step-link-3" href="#steps">Step 3</a></li>
      <li id="step-4" class="step-item"><a id="step-link-4" href="#steps">Step 4</a></li>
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

async function pseudoStyle(
  page: Page,
  selector: string,
  pseudo: string,
): Promise<Record<string, string>> {
  return page.evaluate(
    ({ target, pseudoElement }) => {
      const element = document.querySelector(target);
      if (!element) return { missing: "true" };
      const style = getComputedStyle(element, pseudoElement);
      return {
        backgroundColor: style.backgroundColor,
        borderRadius: style.borderRadius,
        borderTopColor: style.borderTopColor,
        borderTopWidth: style.borderTopWidth,
        content: style.content,
        display: style.display,
        height: style.height,
        left: style.left,
        position: style.position,
        top: style.top,
        transform: style.transform,
        width: style.width,
        zIndex: style.zIndex,
      };
    },
    { target: selector, pseudoElement: pseudo },
  );
}

test("keeps legacy step connectors, active marker, and following states", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#step")).toHaveCSS("display", "flex");
  await expect(page.locator("#step")).toHaveCSS("flex-wrap", "nowrap");
  await expect(page.locator("#step")).toHaveCSS("list-style-type", "none");
  await expect(page.locator("#step")).toHaveCSS("margin", "4px 0px");
  await expect(page.locator("#step-2")).toHaveCSS("flex-grow", "1");
  await expect(page.locator("#step-2")).toHaveCSS("flex-shrink", "1");
  await expect(page.locator("#step-2")).toHaveCSS("margin-top", "0px");
  await expect(page.locator("#step-2")).toHaveCSS("min-height", "20px");
  await expect(page.locator("#step-2")).toHaveCSS("position", "relative");
  await expect(page.locator("#step-2")).toHaveCSS("text-align", "center");

  const connector = await pseudoStyle(page, "#step-2", "::before");
  expect(connector).toMatchObject({
    backgroundColor: "rgb(24, 24, 27)",
    content: '""',
    height: "2px",
    position: "absolute",
    top: "9px",
  });
  const connectorGeometry = await page.evaluate(() => {
    const item = document.querySelector("#step-2");
    if (!item) return { left: Number.NaN, width: Number.NaN, itemWidth: Number.NaN };
    const style = getComputedStyle(item, "::before");
    return {
      left: Number.parseFloat(style.left),
      width: Number.parseFloat(style.width),
      itemWidth: (item as HTMLElement).getBoundingClientRect().width,
    };
  });
  expect(connectorGeometry.left).toBeCloseTo(-connectorGeometry.itemWidth / 2, 1);
  expect(connectorGeometry.width).toBeCloseTo(connectorGeometry.itemWidth, 1);

  await expect(page.locator("#step-link-2")).toHaveCSS("color", "rgb(24, 24, 27)");
  await expect(page.locator("#step-link-2")).toHaveCSS("display", "inline-block");
  await expect(page.locator("#step-link-2")).toHaveCSS("padding", "20px 10px 0px");
  await expect(page.locator("#step-link-2")).toHaveCSS("text-decoration-line", "none");

  const marker = await pseudoStyle(page, "#step-link-1", "::before");
  expect(marker).toMatchObject({
    backgroundColor: "rgb(24, 24, 27)",
    borderTopColor: "rgb(255, 255, 255)",
    borderTopWidth: "2px",
    content: '""',
    display: "block",
    height: "12px",
    position: "absolute",
    top: "4px",
    width: "12px",
    zIndex: "1",
  });
  expect(marker.borderRadius).toMatch(/^(50%|6px)$/);
  expect(marker.transform).toMatch(/^matrix\(1, 0, 0, 1, -6, 0\)$/);
  const markerGeometry = await page.evaluate(() => {
    const link = document.querySelector("#step-link-1");
    const item = document.querySelector("#step-1");
    if (!link || !item) return { left: Number.NaN, itemWidth: Number.NaN };
    return {
      left: Number.parseFloat(getComputedStyle(link, "::before").left),
      itemWidth: (item as HTMLElement).getBoundingClientRect().width,
    };
  });
  expect(markerGeometry.left).toBeCloseTo(markerGeometry.itemWidth / 2, 1);

  const activeMarker = await pseudoStyle(page, "#step-link-2", "::before");
  expect(activeMarker).toMatchObject({
    backgroundColor: "rgb(255, 255, 255)",
    borderTopColor: "rgb(24, 24, 27)",
    borderTopWidth: "2px",
  });

  await expect(page.locator("#step-link-3")).toHaveCSS("color", "rgb(161, 161, 170)");
  await expect(page.locator("#step-link-4")).toHaveCSS("color", "rgb(161, 161, 170)");
  expect(await pseudoStyle(page, "#step-3", "::before")).toMatchObject({
    backgroundColor: "rgb(228, 228, 231)",
  });
  expect(await pseudoStyle(page, "#step-link-3", "::before")).toMatchObject({
    backgroundColor: "rgb(228, 228, 231)",
  });
  expect(await pseudoStyle(page, "#step-link-1", "::before")).toMatchObject({
    backgroundColor: "rgb(24, 24, 27)",
  });
});

test("supports global and nested step token overrides", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-color-primary: rgb(1 2 3);
        --spectra-color-background: rgb(4 5 6);
        --spectra-color-border: rgb(7 8 9);
        --spectra-color-text-subtle: rgb(10 11 12);
        --spectra-border-width-lg: 3px;
        --spectra-space-1: 7px;
        --spectra-space-3: 11px;
        --spectra-z-index-active: 5;
      }
      .theme-a {
        --spectra-color-primary: rgb(20 21 22);
        --spectra-color-background: rgb(23 24 25);
        --spectra-color-border: rgb(26 27 28);
        --spectra-color-text-subtle: rgb(29 30 31);
        --spectra-border-width-lg: 5px;
        --spectra-space-1: 17px;
        --spectra-space-3: 21px;
        --spectra-z-index-active: 9;
      }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <ul id="global" class="step">
        <li id="global-1" class="step-item"><a id="global-link-1" href="#steps">Step 1</a></li>
        <li id="global-2" class="step-item active"><a id="global-link-2" href="#steps">Step 2</a></li>
        <li id="global-3" class="step-item"><a id="global-link-3" href="#steps">Step 3</a></li>
      </ul>
      <div class="theme-a">
        <ul id="a" class="step">
          <li id="a-1" class="step-item"><a id="a-link-1" href="#steps">Step 1</a></li>
          <li id="a-2" class="step-item active"><a id="a-link-2" href="#steps">Step 2</a></li>
          <li id="a-3" class="step-item"><a id="a-link-3" href="#steps">Step 3</a></li>
        </ul>
      </div>
      <ul id="after" class="step">
        <li id="after-1" class="step-item"><a id="after-link-1" href="#steps">Step 1</a></li>
      </ul>
    `;
  });

  await expect(page.locator("#global-link-1")).toHaveCSS("color", "rgb(1, 2, 3)");
  expect(await pseudoStyle(page, "#global-2", "::before")).toMatchObject({
    backgroundColor: "rgb(1, 2, 3)",
  });
  expect(await pseudoStyle(page, "#global-link-1", "::before")).toMatchObject({
    backgroundColor: "rgb(1, 2, 3)",
    borderTopColor: "rgb(4, 5, 6)",
    borderTopWidth: "3px",
    height: "11px",
    width: "11px",
    top: "7px",
    zIndex: "5",
  });
  expect(await pseudoStyle(page, "#global-link-2", "::before")).toMatchObject({
    backgroundColor: "rgb(4, 5, 6)",
    borderTopColor: "rgb(1, 2, 3)",
  });
  await expect(page.locator("#global-link-3")).toHaveCSS("color", "rgb(10, 11, 12)");
  expect(await pseudoStyle(page, "#global-3", "::before")).toMatchObject({
    backgroundColor: "rgb(7, 8, 9)",
  });

  await expect(page.locator("#a-link-1")).toHaveCSS("color", "rgb(20, 21, 22)");
  expect(await pseudoStyle(page, "#a-2", "::before")).toMatchObject({
    backgroundColor: "rgb(20, 21, 22)",
  });
  expect(await pseudoStyle(page, "#a-link-1", "::before")).toMatchObject({
    backgroundColor: "rgb(20, 21, 22)",
    borderTopColor: "rgb(23, 24, 25)",
    borderTopWidth: "5px",
    height: "21px",
    width: "21px",
    top: "17px",
    zIndex: "9",
  });
  expect(await pseudoStyle(page, "#a-link-2", "::before")).toMatchObject({
    backgroundColor: "rgb(23, 24, 25)",
    borderTopColor: "rgb(20, 21, 22)",
  });
  await expect(page.locator("#a-link-3")).toHaveCSS("color", "rgb(29, 30, 31)");
  expect(await pseudoStyle(page, "#a-3", "::before")).toMatchObject({
    backgroundColor: "rgb(26, 27, 28)",
  });

  await expect(page.locator("#after-link-1")).toHaveCSS("color", "rgb(1, 2, 3)");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .step .step-item a { color: rgb(7 8 9); }
      .step .step-item a::before { background: rgb(10 11 12); }
      .step .step-item.active ~ .step-item a::before { background: rgb(13 14 15); }
    `,
  );

  await expect(page.locator("#step-link-1")).toHaveCSS("color", "rgb(7, 8, 9)");
  expect(await pseudoStyle(page, "#step-link-1", "::before")).toMatchObject({
    backgroundColor: "rgb(10, 11, 12)",
  });
  expect(await pseudoStyle(page, "#step-link-3", "::before")).toMatchObject({
    backgroundColor: "rgb(13, 14, 15)",
  });
});
