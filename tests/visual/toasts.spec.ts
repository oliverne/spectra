import { readFile } from "node:fs/promises";
import { type Browser, expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <div id="toast" class="toast">
      <button id="toast-clear" class="btn btn-clear float-right" type="button" aria-label="Close"></button>
      <h6 id="toast-title">Toast Title</h6>
      <p id="toast-text">Lorem ipsum <a id="toast-link" href="#toasts">dolor</a> sit amet.</p>
      <p id="toast-last">Last paragraph.</p>
    </div>
    <div id="toast-plain" class="toast">Plain toast</div>
    <div id="toast-primary" class="toast toast-primary"><p id="primary-text">Primary</p></div>
    <div id="toast-success" class="toast toast-success"><p id="success-text">Success</p></div>
    <div id="toast-warning" class="toast toast-warning"><p id="warning-text">Warning</p></div>
    <div id="toast-error" class="toast toast-error"><p id="error-text">Error</p></div>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; display: grid; gap: 12px; padding: 12px; width: 720px; }
`;

const toastSelectors = [
  "#toast",
  "#toast-clear",
  "#toast-title",
  "#toast-text",
  "#toast-link",
  "#toast-last",
  "#toast-plain",
  "#toast-primary",
  "#toast-success",
  "#toast-warning",
  "#toast-error",
];

const styleProperties = [
  "backgroundColor",
  "borderBottomColor",
  "borderBottomLeftRadius",
  "borderBottomRightRadius",
  "borderBottomStyle",
  "borderBottomWidth",
  "borderTopColor",
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderTopStyle",
  "borderTopWidth",
  "color",
  "display",
  "margin",
  "marginBottom",
  "opacity",
  "padding",
  "textDecorationLine",
  "width",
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

async function toastStyles(page: Page) {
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
    { targets: toastSelectors, properties: styleProperties },
  );
}

async function withTwoPages(browser: Browser) {
  const context = await browser.newContext({ viewport: { width: 960, height: 900 } });
  const legacy = await context.newPage();
  const spectra = await context.newPage();
  await Promise.all([render(legacy, legacyCss), render(spectra, spectraCss)]);
  return { context, legacy, spectra };
}

test("matches legacy toast computed styles and pixels", async ({ browser }) => {
  const { context, legacy, spectra } = await withTwoPages(browser);

  expect(await toastStyles(spectra)).toEqual(await toastStyles(legacy));
  expect(await spectra.locator("#fixture").screenshot()).toEqual(
    await legacy.locator("#fixture").screenshot(),
  );
  await context.close();
});

test("keeps legacy variants, links, clear button, and last paragraph behavior", async ({
  page,
}) => {
  await render(page, spectraCss);

  await expect(page.locator("#toast")).toHaveCSS("display", "block");
  await expect(page.locator("#toast")).toHaveCSS("padding", "8px");
  await expect(page.locator("#toast")).toHaveCSS("border-top-width", "1px");
  await expect(page.locator("#toast")).toHaveCSS("border-top-style", "solid");
  await expect(page.locator("#toast")).toHaveCSS("border-top-color", "rgb(48, 55, 66)");
  await expect(page.locator("#toast")).toHaveCSS("border-radius", "2px");
  await expect(page.locator("#toast")).toHaveCSS("background-color", "rgba(48, 55, 66, 0.95)");
  await expect(page.locator("#toast")).toHaveCSS("color", "rgb(255, 255, 255)");

  await expect(page.locator("#toast-primary")).toHaveCSS(
    "background-color",
    "rgba(87, 85, 217, 0.95)",
  );
  await expect(page.locator("#toast-primary")).toHaveCSS("border-top-color", "rgb(87, 85, 217)");
  await expect(page.locator("#toast-success")).toHaveCSS(
    "background-color",
    "rgba(50, 182, 67, 0.95)",
  );
  await expect(page.locator("#toast-success")).toHaveCSS("border-top-color", "rgb(50, 182, 67)");
  await expect(page.locator("#toast-warning")).toHaveCSS(
    "background-color",
    "rgba(255, 183, 0, 0.95)",
  );
  await expect(page.locator("#toast-warning")).toHaveCSS("border-top-color", "rgb(255, 183, 0)");
  await expect(page.locator("#toast-error")).toHaveCSS(
    "background-color",
    "rgba(232, 86, 0, 0.95)",
  );
  await expect(page.locator("#toast-error")).toHaveCSS("border-top-color", "rgb(232, 86, 0)");

  await expect(page.locator("#toast-link")).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(page.locator("#toast-link")).toHaveCSS("text-decoration-line", "underline");
  await page.locator("#toast-link").hover();
  await expect(page.locator("#toast-link")).toHaveCSS("opacity", "0.75");
  await page.mouse.move(0, 0);
  await expect(page.locator("#toast-link")).toHaveCSS("opacity", "1");
  await page.locator("#toast-link").focus();
  await expect(page.locator("#toast-link")).toHaveCSS("opacity", "0.75");
  await page.locator("#toast-link").evaluate((element) => {
    element.classList.add("active");
  });
  await expect(page.locator("#toast-link")).toHaveCSS("opacity", "0.75");

  await expect(page.locator("#toast-clear")).toHaveCSS("margin", "2px");
  await expect(page.locator("#toast-last")).toHaveCSS("margin-bottom", "0px");
});

test("binds toast colors and spacing to global and nested tokens", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-border-radius: 7px;
        --spectra-color-dark: rgb(1 2 3);
        --spectra-color-error: rgb(4 5 6);
        --spectra-color-on-accent: rgb(7 8 9);
        --spectra-color-primary: rgb(10 11 12);
        --spectra-color-success: rgb(13 14 15);
        --spectra-color-toast-dark: rgb(20 21 22 / 50%);
        --spectra-color-toast-error: rgb(23 24 25 / 60%);
        --spectra-color-toast-primary: rgb(26 27 28 / 70%);
        --spectra-color-toast-success: rgb(29 30 31 / 80%);
        --spectra-color-toast-warning: rgb(32 33 34 / 90%);
        --spectra-color-warning: rgb(35 36 37);
        --spectra-space-2: 5px;
        --spectra-space-half: 15px;
      }
      .theme-a {
        --spectra-border-radius: 13px;
        --spectra-color-dark: rgb(41 42 43);
        --spectra-color-error: rgb(44 45 46);
        --spectra-color-on-accent: rgb(47 48 49);
        --spectra-color-primary: rgb(50 51 52);
        --spectra-color-success: rgb(53 54 55);
        --spectra-color-toast-dark: rgb(60 61 62 / 40%);
        --spectra-color-toast-error: rgb(63 64 65 / 50%);
        --spectra-color-toast-primary: rgb(66 67 68 / 60%);
        --spectra-color-toast-success: rgb(69 70 71 / 70%);
        --spectra-color-toast-warning: rgb(72 73 74 / 80%);
        --spectra-color-warning: rgb(75 76 77);
        --spectra-space-2: 25px;
        --spectra-space-half: 35px;
      }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <div id="global" class="toast"><p>Global <a id="global-link" href="#toasts">link</a></p></div>
      <div class="theme-a">
        <div id="a" class="toast"><p>Theme A <a id="a-link" href="#toasts">link</a></p></div>
        <div id="a-primary" class="toast toast-primary"><p>Primary</p></div>
        <div id="a-error" class="toast toast-error"><p>Error</p></div>
      </div>
      <div id="after" class="toast"><p>After <a id="after-link" href="#toasts">link</a></p></div>
      <div id="warn" class="toast toast-warning"><p>Warning</p></div>
    `;
  });

  await expect(page.locator("#global")).toHaveCSS("background-color", "rgba(20, 21, 22, 0.5)");
  await expect(page.locator("#global")).toHaveCSS("border-top-color", "rgb(1, 2, 3)");
  await expect(page.locator("#global")).toHaveCSS("border-radius", "7px");
  await expect(page.locator("#global")).toHaveCSS("padding", "5px");
  await expect(page.locator("#global")).toHaveCSS("color", "rgb(7, 8, 9)");
  await expect(page.locator("#global-link")).toHaveCSS("color", "rgb(7, 8, 9)");

  await expect(page.locator("#a")).toHaveCSS("background-color", "rgba(60, 61, 62, 0.4)");
  await expect(page.locator("#a")).toHaveCSS("border-top-color", "rgb(41, 42, 43)");
  await expect(page.locator("#a")).toHaveCSS("border-radius", "13px");
  await expect(page.locator("#a")).toHaveCSS("padding", "25px");
  await expect(page.locator("#a")).toHaveCSS("color", "rgb(47, 48, 49)");
  await expect(page.locator("#a-link")).toHaveCSS("color", "rgb(47, 48, 49)");
  await expect(page.locator("#a-primary")).toHaveCSS("background-color", "rgba(66, 67, 68, 0.6)");
  await expect(page.locator("#a-primary")).toHaveCSS("border-top-color", "rgb(50, 51, 52)");
  await expect(page.locator("#a-error")).toHaveCSS("background-color", "rgba(63, 64, 65, 0.5)");
  await expect(page.locator("#a-error")).toHaveCSS("border-top-color", "rgb(44, 45, 46)");

  await expect(page.locator("#after")).toHaveCSS("background-color", "rgba(20, 21, 22, 0.5)");
  await expect(page.locator("#after")).toHaveCSS("border-top-color", "rgb(1, 2, 3)");
  await expect(page.locator("#after")).toHaveCSS("border-radius", "7px");
  await expect(page.locator("#after")).toHaveCSS("padding", "5px");
  await expect(page.locator("#after-link")).toHaveCSS("color", "rgb(7, 8, 9)");

  await expect(page.locator("#warn")).toHaveCSS("background-color", "rgba(32, 33, 34, 0.9)");
  await expect(page.locator("#warn")).toHaveCSS("border-top-color", "rgb(35, 36, 37)");

  await page.locator("#fixture").evaluate((element) => {
    element.insertAdjacentHTML(
      "beforeend",
      '<div id="clear-toast" class="toast"><button id="clear-button" class="btn btn-clear" type="button"></button></div>',
    );
  });
  await expect(page.locator("#clear-button")).toHaveCSS("margin", "15px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .toast { background: rgb(1 2 3); border-radius: 9px; padding: 2px; }
      .toast.toast-primary { background: rgb(4 5 6); }
      .toast a { color: rgb(7 8 9); }
      .toast p:last-child { margin-bottom: 3px; }
    `,
  );

  await expect(page.locator("#toast")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#toast")).toHaveCSS("border-radius", "9px");
  await expect(page.locator("#toast")).toHaveCSS("padding", "2px");
  await expect(page.locator("#toast-primary")).toHaveCSS("background-color", "rgb(4, 5, 6)");
  await expect(page.locator("#toast-link")).toHaveCSS("color", "rgb(7, 8, 9)");
  await expect(page.locator("#toast-last")).toHaveCSS("margin-bottom", "3px");
});
