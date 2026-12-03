import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const tags = Array.from({ length: 9 }, (_, index) => {
  return `<input type="radio" id="tag-${index}" class="filter-tag" name="filter-radio" hidden ${index === 0 ? "checked" : ""}>`;
}).join("");

const chips = Array.from({ length: 9 }, (_, index) => {
  return `<label class="chip" for="tag-${index}" id="f-chip-${index}">Tag ${index}</label>`;
}).join("");

const items = [
  { id: "f-item-1", tags: "tag-1 tag-2" },
  { id: "f-item-4", tags: "tag-4" },
  { id: "f-item-8", tags: "tag-8" },
]
  .map(
    (item) =>
      `<div id="${item.id}" class="filter-item card" data-tag="${item.tags}">${item.tags}</div>`,
  )
  .join("");

const fixture = `
  <div id="fixture">
    <div id="filter" class="filter">
      ${tags}
      <div id="filter-nav" class="filter-nav">
        ${chips}
      </div>
      <div id="filter-body" class="filter-body">
        ${items}
      </div>
    </div>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; padding: 12px; width: 640px; }
  .filter-item { padding: 8px; width: 120px; }
`;

const filterSelectors = [
  "#filter",
  "#filter-nav",
  "#f-chip-0",
  "#f-chip-1",
  "#f-chip-8",
  "#filter-body",
  "#f-item-1",
  "#f-item-4",
  "#f-item-8",
];

const styleProperties = [
  "backgroundColor",
  "color",
  "display",
  "flexWrap",
  "marginBottom",
  "marginTop",
];

let legacyBase: string;
let legacyBundle: string;
let spectraBase: string;
let spectraBundle: string;

test.beforeAll(async () => {
  [legacyBase, legacyBundle, spectraBase, spectraBundle] = await Promise.all([
    readFile("tests/fixtures/legacy/spectre.css", "utf8"),
    readFile("tests/fixtures/legacy/spectre-exp.css", "utf8"),
    readFile("dist/spectra.css", "utf8"),
    readFile("dist/spectra-exp.css", "utf8"),
  ]);
});

async function render(page: Page, css: string[], additionalCss = "") {
  await page.setContent(
    `<style>${css.join("\n")}\n${fixtureCss}\n${additionalCss}</style>${fixture}`,
  );
}

async function filterStyles(page: Page) {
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
    { targets: filterSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser, legacyCss: string[], spectraCss: string[]) {
  const context = await browser.newContext({ viewport: { width: 720, height: 480 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy filter computed styles and pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(
    browser,
    [legacyBase, legacyBundle],
    [spectraBase, spectraBundle],
  );

  expect(await filterStyles(spectra)).toEqual(await filterStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("renders the experimentals bundle standalone like the legacy bundle", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser, [legacyBundle], [spectraBundle]);

  expect(await filterStyles(spectra)).toEqual(await filterStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("filters items and highlights chips for tag-0, tag-1, tag-4, and tag-8", async ({ page }) => {
  await render(page, [spectraBase, spectraBundle]);

  await expect(page.locator("#filter-nav")).toHaveCSS("margin-top", "8px");
  await expect(page.locator("#filter-nav")).toHaveCSS("margin-bottom", "8px");
  await expect(page.locator("#filter-body")).toHaveCSS("display", "flex");
  await expect(page.locator("#filter-body")).toHaveCSS("flex-wrap", "wrap");

  // tag-0 (All)
  await expect(page.locator("#f-chip-0")).toHaveCSS("background-color", "rgb(87, 85, 217)");
  await expect(page.locator("#f-chip-0")).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(page.locator("#f-item-1")).toHaveCSS("display", "flex");
  await expect(page.locator("#f-item-4")).toHaveCSS("display", "flex");
  await expect(page.locator("#f-item-8")).toHaveCSS("display", "flex");

  // tag-1
  await page.locator("#f-chip-1").click();
  await expect(page.locator("#f-chip-1")).toHaveCSS("background-color", "rgb(87, 85, 217)");
  await expect(page.locator("#f-item-1")).toHaveCSS("display", "flex");
  await expect(page.locator("#f-item-4")).toHaveCSS("display", "none");
  await expect(page.locator("#f-item-8")).toHaveCSS("display", "none");

  // tag-4
  await page.locator("#f-chip-4").click();
  await expect(page.locator("#f-chip-4")).toHaveCSS("background-color", "rgb(87, 85, 217)");
  await expect(page.locator("#f-item-1")).toHaveCSS("display", "none");
  await expect(page.locator("#f-item-4")).toHaveCSS("display", "flex");
  await expect(page.locator("#f-item-8")).toHaveCSS("display", "none");

  // tag-8
  await page.locator("#f-chip-8").click();
  await expect(page.locator("#f-chip-8")).toHaveCSS("background-color", "rgb(87, 85, 217)");
  await expect(page.locator("#f-item-1")).toHaveCSS("display", "none");
  await expect(page.locator("#f-item-4")).toHaveCSS("display", "none");
  await expect(page.locator("#f-item-8")).toHaveCSS("display", "flex");
});

test("binds filter colors and spacing to global and nested tokens", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      :root {
        --spectra-color-primary: rgb(1 2 3);
        --spectra-color-on-accent: rgb(4 5 6);
        --spectra-space-2: 14px;
      }
      .theme-a {
        --spectra-color-primary: rgb(10 11 12);
        --spectra-color-on-accent: rgb(13 14 15);
        --spectra-space-2: 22px;
      }
    `,
  );

  await expect(page.locator("#filter-nav")).toHaveCSS("margin-top", "14px");
  await expect(page.locator("#f-chip-0")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#f-chip-0")).toHaveCSS("color", "rgb(4, 5, 6)");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      `<div class="theme-a">
        <div class="filter">
          <input type="radio" id="a-tag-0" class="filter-tag" name="a-radio" hidden checked>
          <div id="a-filter-nav" class="filter-nav">
            <label class="chip" for="a-tag-0" id="a-chip-0">All</label>
          </div>
        </div>
      </div>`,
    );
  });

  await expect(page.locator("#a-filter-nav")).toHaveCSS("margin-top", "22px");
  // Nested scope still uses #tag-0 selector for checked chip in legacy CSS, so test token on nav spacing
  await expect(page.locator("#a-filter-nav")).toHaveCSS("margin-bottom", "22px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      .filter .filter-nav { margin: 20px 0; }
      .filter .filter-tag#tag-0:checked ~ .filter-nav .chip[for="tag-0"] { background: rgb(20 30 40); }
    `,
  );

  await expect(page.locator("#filter-nav")).toHaveCSS("margin-top", "20px");
  await expect(page.locator("#f-chip-0")).toHaveCSS("background-color", "rgb(20, 30, 40)");
});
