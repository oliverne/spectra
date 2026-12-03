import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const directions = ["top", "right", "bottom", "left"] as const;

const fixture = `
  <div id="fixture">
    <button id="top" class="btn tooltip" data-tooltip="Top Tooltip Text" type="button">Top</button>
    <button id="right" class="btn tooltip tooltip-right" data-tooltip="Right Tooltip Text" type="button">Right</button>
    <button id="bottom" class="btn tooltip tooltip-bottom" data-tooltip="Bottom Tooltip Text" type="button">Bottom</button>
    <button id="left" class="btn tooltip tooltip-left" data-tooltip="Left Tooltip Text" type="button">Left</button>
    <button id="multiline" class="btn tooltip" data-tooltip="First line&#10;Second line" type="button">Multiline</button>
    <button id="disabled" class="btn tooltip" data-tooltip="Disabled" disabled type="button">Disabled</button>
    <span id="class-disabled" class="tooltip disabled" data-tooltip="Class disabled" tabindex="0">Class</span>
  </div>
`;

const fixtureCss = `
  #fixture {
    align-items: center;
    background: #fff;
    display: flex;
    flex-wrap: wrap;
    gap: 24px;
    justify-content: center;
    min-height: 600px;
    padding: 180px 120px;
    width: 900px;
  }
`;

const singleCss = `
  #fixture {
    align-items: center;
    background: #fff;
    display: flex;
    height: 600px;
    justify-content: center;
    width: 900px;
  }
`;

const tooltipSelectors = [
  "#top",
  "#right",
  "#bottom",
  "#left",
  "#multiline",
  "#disabled",
  "#class-disabled",
];

const pseudoProperties = [
  "backgroundColor",
  "borderRadius",
  "bottom",
  "color",
  "content",
  "display",
  "fontSize",
  "height",
  "left",
  "maxWidth",
  "opacity",
  "overflow",
  "padding",
  "pointerEvents",
  "position",
  "right",
  "textOverflow",
  "top",
  "transform",
  "transitionDuration",
  "transitionProperty",
  "whiteSpace",
  "width",
  "zIndex",
];

let legacyCss: string;
let spectraCss: string;

test.beforeAll(async () => {
  [legacyCss, spectraCss] = await Promise.all([
    readFile("tests/fixtures/legacy/spectre.css", "utf8"),
    readFile("dist/spectra.css", "utf8"),
  ]);
});

async function render(page: Page, css: string, additionalCss = "") {
  await page.setContent(`<style>${css}\n${fixtureCss}\n${additionalCss}</style>${fixture}`);
}

async function tooltipStyles(page: Page) {
  return page.evaluate(
    ({ targets, properties }) => {
      const snapshot: Record<string, Record<string, string>> = {};
      for (const selector of targets) {
        const element = document.querySelector(selector);
        if (!element) {
          snapshot[selector] = { missing: "true" };
          continue;
        }
        const style = getComputedStyle(element, "::after");
        snapshot[selector] = Object.fromEntries(
          properties.map((property) => [property, style[property as never] as string]),
        );
      }
      return snapshot;
    },
    { targets: tooltipSelectors, properties: pseudoProperties },
  );
}

async function afterStyle(page: Page, selector: string, property: string) {
  return page
    .locator(selector)
    .evaluate(
      (element, name) => getComputedStyle(element, "::after").getPropertyValue(name),
      property,
    );
}

function px(value: string, base: number) {
  const number = Number.parseFloat(value);
  return value.trim().endsWith("%") ? (base * number) / 100 : number;
}

async function afterTransform(page: Page, selector: string) {
  return page.locator(selector).evaluate((element) => {
    const value = getComputedStyle(element, "::after").transform;
    const match = value.match(/matrix\(([^)]+)\)/);
    return match ? match[1].split(",").map((part) => Number.parseFloat(part.trim())) : null;
  });
}

async function withTwoPages(browser: Browser) {
  const context = await browser.newContext({ viewport: { width: 960, height: 900 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy tooltip computed styles and hovered pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser);

  expect(await tooltipStyles(spectra)).toEqual(await tooltipStyles(legacy));

  for (const direction of directions) {
    await Promise.all([
      spectra.setContent(
        `<style>${spectraCss}\n${singleCss}</style><div id="fixture"><button id="target" class="btn tooltip${
          direction === "top" ? "" : ` tooltip-${direction}`
        }" data-tooltip="Tooltip content" type="button">Target</button></div>`,
      ),
      legacy.setContent(
        `<style>${legacyCss}\n${singleCss}</style><div id="fixture"><button id="target" class="btn tooltip${
          direction === "top" ? "" : ` tooltip-${direction}`
        }" data-tooltip="Tooltip content" type="button">Target</button></div>`,
      ),
    ]);
    await Promise.all([spectra.locator("#target").hover(), legacy.locator("#target").hover()]);
    await Promise.all([spectra.waitForTimeout(300), legacy.waitForTimeout(300)]);
    expect(await spectra.locator("#fixture").screenshot(), `${direction} tooltip`).toEqual(
      await legacy.locator("#fixture").screenshot(),
    );
  }

  await context.close();
});

test("keeps legacy content, directions, hover, focus, and disabled behavior", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#top")).toHaveCSS("position", "relative");
  expect(await afterStyle(page, "#top", "content")).toBe('"Top Tooltip Text"');
  expect(await afterStyle(page, "#top", "background-color")).toBe("rgba(48, 55, 66, 0.95)");
  expect(await afterStyle(page, "#top", "color")).toBe("rgb(255, 255, 255)");
  expect(await afterStyle(page, "#top", "border-radius")).toBe("2px");
  expect(await afterStyle(page, "#top", "display")).toBe("block");
  expect(await afterStyle(page, "#top", "font-size")).toBe("14px");
  expect(await afterStyle(page, "#top", "padding")).toBe("4px 8px");
  expect(await afterStyle(page, "#top", "max-width")).toBe("320px");
  expect(await afterStyle(page, "#top", "opacity")).toBe("0");
  expect(await afterStyle(page, "#top", "overflow")).toBe("hidden");
  expect(await afterStyle(page, "#top", "pointer-events")).toBe("none");
  expect(await afterStyle(page, "#top", "position")).toBe("absolute");
  expect(await afterStyle(page, "#top", "text-overflow")).toBe("ellipsis");
  expect(await afterStyle(page, "#top", "transition-duration")).toBe("0.2s, 0.2s");
  expect(await afterStyle(page, "#top", "transition-property")).toBe("opacity, transform");
  expect(await afterStyle(page, "#top", "white-space")).toBe("pre");
  expect(await afterStyle(page, "#top", "z-index")).toBe("300");

  const topGeometry = await page.evaluate(() => {
    const element = document.querySelector("#top") as HTMLElement;
    const style = getComputedStyle(element, "::after");
    return {
      afterHeight: style.height,
      bottom: style.bottom,
      elementHeight: element.clientHeight,
      elementWidth: element.clientWidth,
      left: style.left,
    };
  });
  expect(px(topGeometry.bottom, topGeometry.elementHeight)).toBeCloseTo(
    topGeometry.elementHeight,
    0,
  );
  expect(px(topGeometry.left, topGeometry.elementWidth)).toBeCloseTo(
    topGeometry.elementWidth / 2,
    0,
  );

  const baseTop = await afterTransform(page, "#top");
  expect(baseTop?.[0]).toBeCloseTo(1, 1);
  expect(baseTop?.[4]).toBeCloseTo(-px(await afterStyle(page, "#top", "width"), 0) / 2, 0);
  expect(baseTop?.[5]).toBeCloseTo(8, 1);

  await page.locator("#top").hover();
  await page.waitForTimeout(300);
  expect(await afterStyle(page, "#top", "opacity")).toBe("1");
  const hoveredTop = await afterTransform(page, "#top");
  expect(hoveredTop?.[5]).toBeCloseTo(-4, 1);
  await page.mouse.move(0, 0);
  await page.waitForTimeout(300);
  expect(await afterStyle(page, "#top", "opacity")).toBe("0");

  await page.locator("#right").hover();
  await page.waitForTimeout(300);
  const hoveredRight = await afterTransform(page, "#right");
  const rightHeight = px(await afterStyle(page, "#right", "height"), 0);
  expect(hoveredRight?.[4]).toBeCloseTo(4, 1);
  expect(hoveredRight?.[5]).toBeCloseTo(rightHeight / 2, 0);

  await page.locator("#bottom").hover();
  await page.waitForTimeout(300);
  const hoveredBottom = await afterTransform(page, "#bottom");
  const bottomWidth = px(await afterStyle(page, "#bottom", "width"), 0);
  expect(hoveredBottom?.[4]).toBeCloseTo(-bottomWidth / 2, 0);
  expect(hoveredBottom?.[5]).toBeCloseTo(4, 1);

  await page.locator("#left").hover();
  await page.waitForTimeout(300);
  const hoveredLeft = await afterTransform(page, "#left");
  const leftHeight = px(await afterStyle(page, "#left", "height"), 0);
  expect(hoveredLeft?.[4]).toBeCloseTo(-4, 1);
  expect(hoveredLeft?.[5]).toBeCloseTo(leftHeight / 2, 0);

  await page.locator("#bottom").focus();
  await page.waitForTimeout(300);
  expect(await afterStyle(page, "#bottom", "opacity")).toBe("1");

  await expect(page.locator("#disabled")).toHaveCSS("pointer-events", "auto");
  await expect(page.locator("#class-disabled")).toHaveCSS("pointer-events", "auto");
  expect(await afterStyle(page, "#multiline", "height")).not.toBe(
    await afterStyle(page, "#top", "height"),
  );
});

test("binds tooltip styling to global and nested tokens", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-border-radius: 7px;
        --spectra-color-on-accent: rgb(1 2 3);
        --spectra-color-tooltip: rgb(4 5 6 / 50%);
        --spectra-control-width-sm: 200px;
        --spectra-font-size-sm: 15px;
        --spectra-space-1: 5px;
        --spectra-space-2: 9px;
        --spectra-z-index-3: 7;
      }
      .theme-a {
        --spectra-border-radius: 13px;
        --spectra-color-on-accent: rgb(20 21 22);
        --spectra-color-tooltip: rgb(23 24 25 / 60%);
        --spectra-control-width-sm: 260px;
        --spectra-font-size-sm: 25px;
        --spectra-space-1: 15px;
        --spectra-space-2: 25px;
        --spectra-z-index-3: 9;
      }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <button id="global" class="btn tooltip" data-tooltip="Global" type="button">Global</button>
      <div class="theme-a">
        <button id="a" class="btn tooltip" data-tooltip="Theme A" type="button">Theme A</button>
      </div>
      <button id="after" class="btn tooltip" data-tooltip="After" type="button">After</button>
    `;
  });

  expect(await afterStyle(page, "#global", "background-color")).toBe("rgba(4, 5, 6, 0.5)");
  expect(await afterStyle(page, "#global", "color")).toBe("rgb(1, 2, 3)");
  expect(await afterStyle(page, "#global", "border-radius")).toBe("7px");
  expect(await afterStyle(page, "#global", "font-size")).toBe("15px");
  expect(await afterStyle(page, "#global", "max-width")).toBe("200px");
  expect(await afterStyle(page, "#global", "padding")).toBe("5px 9px");
  expect(await afterStyle(page, "#global", "z-index")).toBe("7");
  const globalTransform = await afterTransform(page, "#global");
  expect(globalTransform?.[5]).toBeCloseTo(9, 1);

  expect(await afterStyle(page, "#a", "background-color")).toBe("rgba(23, 24, 25, 0.6)");
  expect(await afterStyle(page, "#a", "color")).toBe("rgb(20, 21, 22)");
  expect(await afterStyle(page, "#a", "border-radius")).toBe("13px");
  expect(await afterStyle(page, "#a", "font-size")).toBe("25px");
  expect(await afterStyle(page, "#a", "max-width")).toBe("260px");
  expect(await afterStyle(page, "#a", "padding")).toBe("15px 25px");
  expect(await afterStyle(page, "#a", "z-index")).toBe("9");
  const themeTransform = await afterTransform(page, "#a");
  expect(themeTransform?.[5]).toBeCloseTo(25, 1);

  expect(await afterStyle(page, "#after", "background-color")).toBe("rgba(4, 5, 6, 0.5)");
  expect(await afterStyle(page, "#after", "padding")).toBe("5px 9px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .tooltip::after { background: rgb(1 2 3); content: "External"; transition: none; }
      .tooltip:hover::after { transform: none; }
      .tooltip.tooltip-right::after { left: 3px; }
    `,
  );

  expect(await afterStyle(page, "#top", "background-color")).toBe("rgb(1, 2, 3)");
  expect(await afterStyle(page, "#top", "content")).toBe('"External"');
  expect(await afterStyle(page, "#top", "transition-duration")).toBe("0s");

  await page.locator("#top").hover();
  const transform = await afterTransform(page, "#top");
  expect(transform).toBeNull();
  expect(await afterStyle(page, "#right", "left")).toBe("3px");
});
