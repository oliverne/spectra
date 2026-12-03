import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const directions = ["top", "right", "bottom", "left"] as const;

const fixture = `
  <div id="fixture">
    ${directions
      .map(
        (direction) => `
      <div id="${direction}-popover" class="popover${direction === "top" ? "" : ` popover-${direction}`}">
        <button id="${direction}-trigger" class="btn" type="button">${direction}</button>
        <div id="${direction}-container" class="popover-container">
          <div id="${direction}-card" class="card">
            <div class="card-header"><div class="card-title h5">Apple</div></div>
            <div class="card-body">Tools for the mind.</div>
          </div>
        </div>
      </div>`,
      )
      .join("")}
  </div>
`;

const fixtureCss = `
  #fixture {
    background: #fff;
    display: grid;
    gap: 120px 80px;
    grid-template-columns: 1fr 1fr;
    justify-items: center;
    padding: 100px 60px;
    width: 720px;
  }
`;

const popoverSelectors = directions.flatMap((direction) => [
  `#${direction}-popover`,
  `#${direction}-trigger`,
  `#${direction}-container`,
  `#${direction}-card`,
]);

const styleProperties = [
  "borderTopStyle",
  "borderTopWidth",
  "boxShadow",
  "display",
  "left",
  "opacity",
  "padding",
  "position",
  "top",
  "transform",
  "transitionDuration",
  "transitionProperty",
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

async function popoverStyles(page: Page) {
  return page.evaluate(
    ({ targets, properties }) => {
      const snapshot: Record<string, Record<string, string>> = {};
      for (const selector of targets) {
        const element = document.querySelector(selector);
        if (!element) {
          snapshot[selector] = { missing: "true" };
          continue;
        }
        const style = getComputedStyle(element);
        snapshot[selector] = Object.fromEntries(
          properties.map((property) => [property, style[property as never] as string]),
        );
      }
      return snapshot;
    },
    { targets: popoverSelectors, properties: styleProperties },
  );
}

async function transformOf(page: Page, selector: string) {
  return page.locator(selector).evaluate((element) => {
    const value = getComputedStyle(element).transform;
    const match = value.match(/matrix\(([^)]+)\)/);
    return match ? match[1].split(",").map((part) => Number.parseFloat(part.trim())) : null;
  });
}

async function waitForOpen(page: Page, selector: string) {
  await expect.poll(async () => (await transformOf(page, selector))?.[0] ?? 0).toBe(1);
  await expect(page.locator(selector)).toHaveCSS("display", "block");
  await expect(page.locator(selector)).toHaveCSS("opacity", "1");
}

async function withTwoPages(browser: Browser) {
  const context = await browser.newContext({ viewport: { width: 960, height: 900 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy popover computed styles and hovered pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser);

  expect(await popoverStyles(spectra)).toEqual(await popoverStyles(legacy));

  for (const direction of directions) {
    await spectra.locator(`#${direction}-popover`).hover();
    await waitForOpen(spectra, `#${direction}-container`);
    await legacy.locator(`#${direction}-popover`).hover();
    await waitForOpen(legacy, `#${direction}-container`);

    expect(
      await spectra.locator(`#${direction}-container`).screenshot(),
      `${direction} popover`,
    ).toEqual(await legacy.locator(`#${direction}-container`).screenshot());
  }

  await context.close();
});

test("keeps legacy hover, focus, and four-direction placement", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#top-popover")).toHaveCSS("position", "relative");

  const container = page.locator("#top-container");
  await expect(container).toHaveCSS("position", "absolute");
  await expect(container).toHaveCSS("width", "320px");
  await expect(container).toHaveCSS("padding", "8px");
  await expect(container).toHaveCSS("opacity", "0");
  await expect(container).toHaveCSS("z-index", "300");
  await expect(container).toHaveCSS("transition-property", "transform");
  await expect(container).toHaveCSS("transition-duration", "0.2s");
  await expect(page.locator("#top-card")).toHaveCSS("border-top-width", "0px");
  await expect(page.locator("#top-card")).toHaveCSS("border-top-style", "none");
  expect(
    await page.locator("#top-card").evaluate((element) => getComputedStyle(element).boxShadow),
  ).toContain("48, 55, 66");
  expect(
    await page.locator("#top-card").evaluate((element) => getComputedStyle(element).boxShadow),
  ).toContain("0px 4px 10px");

  const layout = await page.evaluate(() => {
    const directions = ["top", "right", "bottom", "left"] as const;
    return directions.map((direction) => {
      const popover = document.querySelector(`#${direction}-popover`) as HTMLElement;
      const container = document.querySelector(`#${direction}-container`) as HTMLElement;
      const style = getComputedStyle(container);
      const box = popover.getBoundingClientRect();
      return {
        direction,
        height: container.offsetHeight,
        left: Number.parseFloat(style.left),
        popoverHeight: box.height,
        popoverWidth: box.width,
        top: Number.parseFloat(style.top),
      };
    });
  });

  const byDirection = Object.fromEntries(layout.map((entry) => [entry.direction, entry]));
  expect(byDirection.top.left).toBeCloseTo(byDirection.top.popoverWidth / 2, 1);
  expect(byDirection.top.top).toBeCloseTo(0, 1);
  expect(byDirection.right.left).toBeCloseTo(byDirection.right.popoverWidth, 1);
  expect(byDirection.right.top).toBeCloseTo(byDirection.right.popoverHeight / 2, 1);
  expect(byDirection.bottom.left).toBeCloseTo(byDirection.bottom.popoverWidth / 2, 1);
  expect(byDirection.bottom.top).toBeCloseTo(byDirection.bottom.popoverHeight, 1);
  expect(byDirection.left.left).toBeCloseTo(0, 1);
  expect(byDirection.left.top).toBeCloseTo(byDirection.left.popoverHeight / 2, 1);

  const baseTransform = await transformOf(page, "#top-container");
  expect(baseTransform?.[0]).toBeCloseTo(0, 1);
  expect(baseTransform?.[3]).toBeCloseTo(0, 1);
  expect(baseTransform?.[4]).toBeCloseTo(-160, 1);
  expect(baseTransform?.[5]).toBeCloseTo(-(byDirection.top.height / 2), 1);

  await page.locator("#top-popover").hover();
  await waitForOpen(page, "#top-container");
  const topTransform = await transformOf(page, "#top-container");
  expect(topTransform?.[4]).toBeCloseTo(-160, 1);
  expect(topTransform?.[5]).toBeCloseTo(-byDirection.top.height, 1);

  await page.locator("#right-popover").hover();
  await waitForOpen(page, "#right-container");
  const rightTransform = await transformOf(page, "#right-container");
  expect(rightTransform?.[4]).toBeCloseTo(0, 1);
  expect(rightTransform?.[5]).toBeCloseTo(-byDirection.right.height / 2, 1);

  await page.locator("#bottom-popover").hover();
  await waitForOpen(page, "#bottom-container");
  const bottomTransform = await transformOf(page, "#bottom-container");
  expect(bottomTransform?.[4]).toBeCloseTo(-160, 1);
  expect(bottomTransform?.[5]).toBeCloseTo(0, 1);

  await page.locator("#left-popover").hover();
  await waitForOpen(page, "#left-container");
  const leftTransform = await transformOf(page, "#left-container");
  expect(leftTransform?.[4]).toBeCloseTo(-320, 1);
  expect(leftTransform?.[5]).toBeCloseTo(-byDirection.left.height / 2, 1);

  await page.mouse.move(0, 0);
  await expect(page.locator("#left-container")).toHaveCSS("opacity", "0");

  await page.locator("#bottom-trigger").focus();
  await waitForOpen(page, "#bottom-container");
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await expect(page.locator("#bottom-container")).toHaveCSS("opacity", "0");
});

test("binds the width, padding, z-index, and shadow to global and nested tokens", async ({
  page,
}) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-control-width-sm: 200px;
        --spectra-shadow-xl: 0 3px 4px rgb(29 30 31);
        --spectra-space-2: 9px;
        --spectra-z-index-3: 7;
      }
      .theme-a {
        --spectra-control-width-sm: 260px;
        --spectra-shadow-xl: 0 5px 6px rgb(20 21 22);
        --spectra-space-2: 25px;
        --spectra-z-index-3: 9;
      }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <div id="global" class="popover">
        <button class="btn" type="button">Global</button>
        <div id="global-container" class="popover-container">
          <div id="global-card" class="card"><div class="card-body">Global</div></div>
        </div>
      </div>
      <div class="theme-a">
        <div id="a" class="popover">
          <button class="btn" type="button">Theme A</button>
          <div id="a-container" class="popover-container">
            <div id="a-card" class="card"><div class="card-body">Theme A</div></div>
          </div>
        </div>
      </div>
      <div id="after" class="popover">
        <button class="btn" type="button">After</button>
        <div id="after-container" class="popover-container">
          <div id="after-card" class="card"><div class="card-body">After</div></div>
        </div>
      </div>
    `;
  });

  await expect(page.locator("#global-container")).toHaveCSS("width", "200px");
  await expect(page.locator("#global-container")).toHaveCSS("padding", "9px");
  await expect(page.locator("#global-container")).toHaveCSS("z-index", "7");
  expect(
    await page.locator("#global-card").evaluate((element) => getComputedStyle(element).boxShadow),
  ).toContain("29, 30, 31");

  await expect(page.locator("#a-container")).toHaveCSS("width", "260px");
  await expect(page.locator("#a-container")).toHaveCSS("padding", "25px");
  await expect(page.locator("#a-container")).toHaveCSS("z-index", "9");
  expect(
    await page.locator("#a-card").evaluate((element) => getComputedStyle(element).boxShadow),
  ).toContain("20, 21, 22");

  await expect(page.locator("#after-container")).toHaveCSS("width", "200px");
  await expect(page.locator("#after-container")).toHaveCSS("padding", "9px");
  await expect(page.locator("#after-container")).toHaveCSS("z-index", "7");
  expect(
    await page.locator("#after-card").evaluate((element) => getComputedStyle(element).boxShadow),
  ).toContain("29, 30, 31");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .popover .popover-container { opacity: .5; transition: none; width: 200px; }
      .popover:hover .popover-container { transform: none; }
      .popover .card { border-top: 3px solid rgb(1 2 3); box-shadow: none; }
    `,
  );

  await expect(page.locator("#top-container")).toHaveCSS("opacity", "0.5");
  await expect(page.locator("#top-container")).toHaveCSS("width", "200px");
  await expect(page.locator("#top-container")).toHaveCSS("transition-duration", "0s");
  await expect(page.locator("#top-card")).toHaveCSS("border-top-width", "3px");
  await expect(page.locator("#top-card")).toHaveCSS("border-top-style", "solid");
  await expect(page.locator("#top-card")).toHaveCSS("border-top-color", "rgb(1, 2, 3)");
  await expect(page.locator("#top-card")).toHaveCSS("box-shadow", "none");

  await page.locator("#top-popover").hover();
  await expect(page.locator("#top-container")).toHaveCSS("transform", "none");
});
