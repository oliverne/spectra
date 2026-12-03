import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <ul id="tab" class="tab">
      <li id="tab-item-1" class="tab-item"><a id="tab-link-1" href="#tabs">Music</a></li>
      <li id="tab-item-active" class="tab-item active"><a id="tab-link-active" href="#tabs">Playlists</a></li>
      <li id="tab-item-alink" class="tab-item"><a id="tab-link-alink" class="active" href="#tabs">Radio</a></li>
      <li id="tab-item-clear" class="tab-item">
        <a id="tab-link-clear" href="#tabs">Store</a>
        <span id="tab-clear" class="btn btn-clear" role="button" aria-label="Close"></span>
      </li>
      <li id="tab-item-action" class="tab-item tab-action"><a id="tab-action-link" href="#tabs">Action</a></li>
    </ul>
    <ul id="tab-block" class="tab tab-block">
      <li id="block-item-1" class="tab-item active">
        <a id="block-link-1" class="badge" data-badge="9" href="#tabs">Music</a>
      </li>
      <li id="block-item-2" class="tab-item">
        <a id="block-link-2" class="badge" data-badge="99" href="#tabs">Playlists</a>
      </li>
      <li id="block-item-3" class="tab-item"><a id="block-link-3" href="#tabs">Radio</a></li>
    </ul>
    <ul id="tab-badge" class="tab">
      <li id="badge-item" class="tab-item active">
        <a id="badge-link" class="badge" data-badge="999" href="#tabs">Music</a>
      </li>
      <li class="tab-item"><a href="#tabs">Playlists</a></li>
    </ul>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; display: grid; gap: 16px; padding: 12px; width: 720px; }
`;

const tabSelectors = [
  "#tab",
  "#tab-item-1",
  "#tab-link-1",
  "#tab-item-active",
  "#tab-link-active",
  "#tab-item-alink",
  "#tab-link-alink",
  "#tab-item-clear",
  "#tab-clear",
  "#tab-item-action",
  "#tab-action-link",
  "#tab-block",
  "#block-item-1",
  "#block-link-1",
  "#block-item-2",
  "#block-link-2",
  "#block-item-3",
  "#tab-badge",
  "#badge-item",
  "#badge-link",
];

const styleProperties = [
  "alignItems",
  "borderBottomColor",
  "borderBottomWidth",
  "color",
  "display",
  "flexBasis",
  "flexGrow",
  "flexShrink",
  "flexWrap",
  "listStyleType",
  "margin",
  "marginTop",
  "padding",
  "paddingRight",
  "position",
  "right",
  "textAlign",
  "textDecorationLine",
  "top",
  "transform",
];

const pseudoTargets = [
  { key: "block-badge-after", selector: "#block-link-1", pseudo: "::after" },
  { key: "non-block-badge-after", selector: "#badge-link", pseudo: "::after" },
];

const pseudoProperties = [
  "backgroundColor",
  "borderRadius",
  "content",
  "display",
  "fontSize",
  "height",
  "minWidth",
  "padding",
  "position",
  "right",
  "top",
  "transform",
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

async function tabStyles(page: Page) {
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
    { targets: tabSelectors, properties: styleProperties },
  );
}

async function pseudoStyles(page: Page) {
  return page.evaluate(
    ({ targets, properties }) => {
      const snapshot: Record<string, Record<string, string>> = {};
      for (const { key, selector, pseudo } of targets) {
        const element = document.querySelector(selector);
        if (!element) {
          snapshot[key] = { missing: "true" };
          continue;
        }
        const style = getComputedStyle(element, pseudo);
        snapshot[key] = Object.fromEntries(
          properties.map((property) => [property, style[property as never] as string]),
        );
      }
      return snapshot;
    },
    { targets: pseudoTargets, properties: pseudoProperties },
  );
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
        content: style.content,
        display: style.display,
        fontSize: style.fontSize,
        height: style.height,
        minWidth: style.minWidth,
        padding: style.padding,
        position: style.position,
        right: style.right,
        top: style.top,
        transform: style.transform,
        zIndex: style.zIndex,
      };
    },
    { target: selector, pseudoElement: pseudo },
  );
}

async function withTwoPages(browser: Browser) {
  const context = await browser.newContext({ viewport: { width: 960, height: 900 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy tab computed styles and representative pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser);

  expect(await tabStyles(spectra)).toEqual(await tabStyles(legacy));
  expect(await pseudoStyles(spectra)).toEqual(await pseudoStyles(legacy));

  const [legacyScreenshot, spectraScreenshot] = await Promise.all([
    legacy.locator("#fixture").screenshot(),
    spectra.locator("#fixture").screenshot(),
  ]);
  expect(spectraScreenshot).toEqual(legacyScreenshot);
  await context.close();
});

test("keeps legacy tab borders, active states, clear button, and badges", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#tab")).toHaveCSS("align-items", "center");
  await expect(page.locator("#tab")).toHaveCSS("border-bottom-width", "1px");
  await expect(page.locator("#tab")).toHaveCSS("border-bottom-color", "rgb(218, 222, 228)");
  await expect(page.locator("#tab")).toHaveCSS("display", "flex");
  await expect(page.locator("#tab")).toHaveCSS("flex-wrap", "wrap");
  await expect(page.locator("#tab")).toHaveCSS("list-style-type", "none");
  await expect(page.locator("#tab")).toHaveCSS("margin", "4px 0px 3px");
  await expect(page.locator("#tab-item-1")).toHaveCSS("margin-top", "0px");

  await expect(page.locator("#tab-link-1")).toHaveCSS("border-bottom-width", "2px");
  await expect(page.locator("#tab-link-1")).toHaveCSS("border-bottom-color", "rgba(0, 0, 0, 0)");
  await expect(page.locator("#tab-link-1")).toHaveCSS("color", "rgb(59, 67, 81)");
  await expect(page.locator("#tab-link-1")).toHaveCSS("display", "block");
  await expect(page.locator("#tab-link-1")).toHaveCSS("margin", "0px 8px 0px 0px");
  await expect(page.locator("#tab-link-1")).toHaveCSS("padding", "8px 4px 6px");
  await expect(page.locator("#tab-link-1")).toHaveCSS("text-decoration-line", "none");

  await expect(page.locator("#tab-link-active")).toHaveCSS(
    "border-bottom-color",
    "rgb(87, 85, 217)",
  );
  await expect(page.locator("#tab-link-active")).toHaveCSS("color", "rgb(87, 85, 217)");
  await expect(page.locator("#tab-link-alink")).toHaveCSS(
    "border-bottom-color",
    "rgb(87, 85, 217)",
  );
  await expect(page.locator("#tab-link-alink")).toHaveCSS("color", "rgb(87, 85, 217)");

  await page.locator("#tab-link-1").hover();
  await expect(page.locator("#tab-link-1")).toHaveCSS("color", "rgb(87, 85, 217)");

  await expect(page.locator("#tab-item-action")).toHaveCSS("flex-grow", "1");
  await expect(page.locator("#tab-item-action")).toHaveCSS("flex-shrink", "0");
  await expect(page.locator("#tab-item-action")).toHaveCSS("flex-basis", "auto");
  await expect(page.locator("#tab-item-action")).toHaveCSS("text-align", "right");

  await expect(page.locator("#tab-clear")).toHaveCSS("margin-top", "-4px");

  await expect(page.locator("#block-item-1")).toHaveCSS("flex-grow", "1");
  await expect(page.locator("#block-item-1")).toHaveCSS("flex-shrink", "0");
  await expect(page.locator("#block-item-1")).toHaveCSS("flex-basis", "0px");
  await expect(page.locator("#block-item-1")).toHaveCSS("text-align", "center");
  await expect(page.locator("#block-link-1")).toHaveCSS("margin", "0px");

  const blockBadge = await pseudoStyle(page, "#block-link-1", "::after");
  expect(blockBadge).toMatchObject({
    content: '"9"',
    position: "absolute",
    right: "2px",
    top: "2px",
  });
  expect(blockBadge.transform).toMatch(/^matrix\(1, 0, 0, 1, 0, 0\)$/);

  await expect(page.locator("#badge-link")).toHaveCSS("padding-right", "0px");
});

test("supports global and nested tab token overrides", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-color-border: rgb(1 2 3);
        --spectra-color-primary: rgb(4 5 6);
        --spectra-color-link: rgb(7 8 9);
        --spectra-border-width: 3px;
        --spectra-border-width-lg: 5px;
        --spectra-space-1: 7px;
        --spectra-space-2: 9px;
        --spectra-space-half: 3px;
      }
      .theme-a {
        --spectra-color-border: rgb(20 21 22);
        --spectra-color-primary: rgb(23 24 25);
        --spectra-color-link: rgb(26 27 28);
        --spectra-border-width: 5px;
        --spectra-border-width-lg: 7px;
        --spectra-space-1: 15px;
        --spectra-space-2: 25px;
        --spectra-space-half: 6px;
      }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <ul id="global" class="tab">
        <li class="tab-item active"><a id="global-link" class="badge" data-badge="9" href="#tabs">Global</a></li>
        <li class="tab-item"><a id="global-link-2" href="#tabs">Second</a></li>
      </ul>
      <ul id="global-block" class="tab tab-block">
        <li class="tab-item active"><a id="global-block-link" class="badge" data-badge="9" href="#tabs">Block</a></li>
      </ul>
      <div class="theme-a">
        <ul id="a" class="tab">
          <li class="tab-item active"><a id="a-link" class="badge" data-badge="9" href="#tabs">Theme A</a></li>
          <li class="tab-item"><a id="a-link-2" href="#tabs">Second</a></li>
        </ul>
        <ul id="a-block" class="tab tab-block">
          <li class="tab-item active"><a id="a-block-link" class="badge" data-badge="9" href="#tabs">Block</a></li>
        </ul>
      </div>
      <ul id="after" class="tab">
        <li class="tab-item"><a id="after-link" href="#tabs">After</a></li>
      </ul>
    `;
  });

  await expect(page.locator("#global")).toHaveCSS("border-bottom-width", "3px");
  await expect(page.locator("#global")).toHaveCSS("border-bottom-color", "rgb(1, 2, 3)");
  await expect(page.locator("#global")).toHaveCSS("margin", "7px 0px 4px");
  await expect(page.locator("#global-link")).toHaveCSS("border-bottom-width", "5px");
  await expect(page.locator("#global-link")).toHaveCSS("border-bottom-color", "rgb(4, 5, 6)");
  await expect(page.locator("#global-link")).toHaveCSS("color", "rgb(7, 8, 9)");
  await expect(page.locator("#global-link-2")).toHaveCSS("padding", "9px 7px 4px");
  await expect(page.locator("#global-link-2")).toHaveCSS("margin", "0px 9px 0px 0px");
  expect(await pseudoStyle(page, "#global-block-link", "::after")).toMatchObject({
    right: "3px",
    top: "3px",
  });

  await page.locator("#global-link-2").hover();
  await expect(page.locator("#global-link-2")).toHaveCSS("color", "rgb(7, 8, 9)");

  await expect(page.locator("#a")).toHaveCSS("border-bottom-width", "5px");
  await expect(page.locator("#a")).toHaveCSS("border-bottom-color", "rgb(20, 21, 22)");
  await expect(page.locator("#a")).toHaveCSS("margin", "15px 0px 10px");
  await expect(page.locator("#a-link")).toHaveCSS("border-bottom-width", "7px");
  await expect(page.locator("#a-link")).toHaveCSS("border-bottom-color", "rgb(23, 24, 25)");
  await expect(page.locator("#a-link")).toHaveCSS("color", "rgb(26, 27, 28)");
  await expect(page.locator("#a-link-2")).toHaveCSS("padding", "25px 15px 18px");
  await expect(page.locator("#a-link-2")).toHaveCSS("margin", "0px 25px 0px 0px");
  expect(await pseudoStyle(page, "#a-block-link", "::after")).toMatchObject({
    right: "6px",
    top: "6px",
  });

  await expect(page.locator("#after")).toHaveCSS("border-bottom-width", "3px");
  await expect(page.locator("#after")).toHaveCSS("margin", "7px 0px 4px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .tab { border-bottom-color: rgb(7 8 9); }
      .tab .tab-item a { color: rgb(10 11 12); }
      .tab .tab-item.active a { border-bottom-color: rgb(13 14 15); }
      .tab.tab-block .tab-item .badge[data-badge]::after { right: 6px; }
    `,
  );

  await expect(page.locator("#tab")).toHaveCSS("border-bottom-color", "rgb(7, 8, 9)");
  await expect(page.locator("#tab-link-1")).toHaveCSS("color", "rgb(10, 11, 12)");
  await expect(page.locator("#tab-link-active")).toHaveCSS(
    "border-bottom-color",
    "rgb(13, 14, 15)",
  );
  expect(await pseudoStyle(page, "#block-link-1", "::after")).toMatchObject({ right: "6px" });
});
