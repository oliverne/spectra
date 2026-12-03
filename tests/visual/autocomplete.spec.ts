import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <div id="ac" class="form-autocomplete">
      <div id="ac-input" class="form-autocomplete-input form-input">
        <input id="ac-field" class="form-input" placeholder="Type here" type="text">
      </div>
      <ul id="ac-menu" class="menu">
        <li class="menu-item"><a href="#autocomplete">Item 1</a></li>
        <li class="menu-item"><a href="#autocomplete">Item 2</a></li>
      </ul>
    </div>
    <div id="ac-focused" class="form-autocomplete">
      <div id="ac-focused-input" class="form-autocomplete-input form-input is-focused">
        <input id="ac-focused-field" class="form-input" type="text">
      </div>
    </div>
    <div id="ac-oneline" class="form-autocomplete autocomplete-oneline">
      <div id="ac-oneline-input" class="form-autocomplete-input form-input">
        <span id="ac-chip" class="chip">chip one</span>
        <span id="ac-chip-two" class="chip">chip two</span>
        <input id="ac-oneline-field" class="form-input" type="text">
      </div>
    </div>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; display: grid; gap: 12px; padding: 12px; width: 640px; }
  #ac, #ac-focused, #ac-oneline { width: 320px; }
`;

const autocompleteSelectors = [
  "#ac",
  "#ac-input",
  "#ac-field",
  "#ac-menu",
  "#ac-focused-input",
  "#ac-focused-field",
  "#ac-oneline-input",
  "#ac-chip",
  "#ac-oneline-field",
];

const styleProperties = [
  "alignContent",
  "backgroundColor",
  "borderBottomColor",
  "borderBottomWidth",
  "borderLeftColor",
  "boxShadow",
  "display",
  "flex",
  "flexWrap",
  "height",
  "left",
  "lineHeight",
  "margin",
  "minHeight",
  "overflowX",
  "padding",
  "position",
  "top",
  "width",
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

async function autocompleteStyles(page: Page) {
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
    { targets: autocompleteSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser, legacyCss: string[], spectraCss: string[]) {
  const context = await browser.newContext({ viewport: { width: 720, height: 720 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy autocomplete computed styles and pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(
    browser,
    [legacyBase, legacyBundle],
    [spectraBase, spectraBundle],
  );

  expect(await autocompleteStyles(spectra)).toEqual(await autocompleteStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("renders the experimentals bundle standalone like the legacy bundle", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser, [legacyBundle], [spectraBundle]);

  expect(await autocompleteStyles(spectra)).toEqual(await autocompleteStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("keeps the focused and oneline states", async ({ page }) => {
  await render(page, [spectraBase, spectraBundle]);

  await expect(page.locator("#ac")).toHaveCSS("position", "relative");
  await expect(page.locator("#ac-input")).toHaveCSS("display", "flex");
  await expect(page.locator("#ac-input")).toHaveCSS("align-content", "flex-start");
  await expect(page.locator("#ac-input")).toHaveCSS("flex-wrap", "wrap");
  await expect(page.locator("#ac-input")).toHaveCSS("min-height", "32px");
  await expect(page.locator("#ac-input")).toHaveCSS("padding", "2px");

  await expect(page.locator("#ac-field")).toHaveCSS("flex", "1 0 auto");
  await expect(page.locator("#ac-field")).toHaveCSS("height", "24px");
  await expect(page.locator("#ac-field")).toHaveCSS("margin", "2px");
  const fieldWidth = await page.evaluate(() => {
    const input = document.querySelector("#ac-field") as HTMLElement;
    const container = document.querySelector("#ac-input") as HTMLElement;
    return {
      container: container.getBoundingClientRect().width,
      input: input.getBoundingClientRect().width,
    };
  });
  expect(fieldWidth.input).toBeGreaterThan(fieldWidth.container - 20);
  expect(fieldWidth.input).toBeLessThan(fieldWidth.container);

  await expect(page.locator("#ac-menu")).toHaveCSS("position", "absolute");
  await expect(page.locator("#ac-menu")).toHaveCSS("left", "0px");
  await expect(page.locator("#ac-menu")).toHaveCSS("width", "320px");

  await expect(page.locator("#ac-focused-input")).toHaveCSS(
    "border-bottom-color",
    "rgb(87, 85, 217)",
  );
  await expect(page.locator("#ac-focused-input")).toHaveCSS(
    "box-shadow",
    "rgba(87, 85, 217, 0.2) 0px 0px 0px 2px",
  );

  await expect(page.locator("#ac-oneline-input")).toHaveCSS("flex-wrap", "nowrap");
  await expect(page.locator("#ac-oneline-input")).toHaveCSS("overflow-x", "auto");
  await expect(page.locator("#ac-chip")).toHaveCSS("flex", "1 0 auto");
});

test("binds autocomplete colors and spacing to global and nested tokens", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      :root {
        --spectra-color-focus-ring: rgb(1 2 3 / 40%);
        --spectra-color-primary: rgb(4 5 6);
        --spectra-space-half: 15px;
      }
      .theme-a {
        --spectra-color-focus-ring: rgb(7 8 9 / 60%);
        --spectra-color-primary: rgb(10 11 12);
        --spectra-space-half: 25px;
      }
    `,
  );

  await expect(page.locator("#ac-focused-input")).toHaveCSS("border-bottom-color", "rgb(4, 5, 6)");
  await expect(page.locator("#ac-focused-input")).toHaveCSS(
    "box-shadow",
    "rgba(1, 2, 3, 0.4) 0px 0px 0px 2px",
  );
  await expect(page.locator("#ac-input")).toHaveCSS("padding", "15px");
  await expect(page.locator("#ac-field")).toHaveCSS("margin", "15px");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      `<div class="theme-a">
        <div class="form-autocomplete">
          <div id="a-input" class="form-autocomplete-input form-input is-focused">
            <input id="a-field" class="form-input" type="text">
          </div>
        </div>
      </div>`,
    );
  });

  await expect(page.locator("#a-input")).toHaveCSS("border-bottom-color", "rgb(10, 11, 12)");
  await expect(page.locator("#a-input")).toHaveCSS(
    "box-shadow",
    "rgba(7, 8, 9, 0.6) 0px 0px 0px 2px",
  );
  await expect(page.locator("#a-input")).toHaveCSS("padding", "25px");
  await expect(page.locator("#a-field")).toHaveCSS("margin", "25px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    [spectraBase, spectraBundle],
    `
      .form-autocomplete .form-autocomplete-input { padding: 3px; }
      .form-autocomplete .form-autocomplete-input .form-input { height: 44px; }
      .form-autocomplete .menu { left: 4px; }
      .form-autocomplete.autocomplete-oneline .chip { flex: 5 5 auto; }
    `,
  );

  await expect(page.locator("#ac-input")).toHaveCSS("padding", "3px");
  await expect(page.locator("#ac-field")).toHaveCSS("height", "44px");
  await expect(page.locator("#ac-menu")).toHaveCSS("left", "4px");
  await expect(page.locator("#ac-chip")).toHaveCSS("flex", "5 5 auto");
});
