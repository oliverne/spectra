import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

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

let spectraCss: string;

test.beforeAll(async () => {
  spectraCss = await readFile("dist/spectra.css", "utf8");
});

async function render(page: Page, css: string, additionalCss = "") {
  await page.setContent(`<style>${css}\n${fixtureCss}\n${additionalCss}</style>${fixture}`);
}

test("keeps legacy variants, links, clear button, and last paragraph behavior", async ({
  page,
}) => {
  await render(page, spectraCss);

  await expect(page.locator("#toast")).toHaveCSS("display", "block");
  await expect(page.locator("#toast")).toHaveCSS("padding", "12px 16px");
  await expect(page.locator("#toast")).toHaveCSS("border-top-width", "1px");
  await expect(page.locator("#toast")).toHaveCSS("border-top-style", "solid");
  await expect(page.locator("#toast")).toHaveCSS("border-top-color", "rgb(9, 9, 11)");
  await expect(page.locator("#toast")).toHaveCSS("border-radius", "12px");
  await expect(page.locator("#toast")).toHaveCSS("background-color", "rgb(24, 24, 27)");
  await expect(page.locator("#toast")).toHaveCSS("color", "rgb(250, 250, 250)");

  await expect(page.locator("#toast-primary")).toHaveCSS("background-color", "rgb(24, 24, 27)");
  await expect(page.locator("#toast-primary")).toHaveCSS("border-top-color", "rgb(24, 24, 27)");
  await expect(page.locator("#toast-success")).toHaveCSS("background-color", "rgb(22, 163, 74)");
  await expect(page.locator("#toast-success")).toHaveCSS("border-top-color", "rgb(22, 163, 74)");
  await expect(page.locator("#toast-warning")).toHaveCSS("background-color", "rgb(217, 119, 6)");
  await expect(page.locator("#toast-warning")).toHaveCSS("border-top-color", "rgb(217, 119, 6)");
  await expect(page.locator("#toast-error")).toHaveCSS("background-color", "rgb(220, 38, 38)");
  await expect(page.locator("#toast-error")).toHaveCSS("border-top-color", "rgb(220, 38, 38)");

  await expect(page.locator("#toast-link")).toHaveCSS("color", "rgb(250, 250, 250)");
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
        --spectra-border-radius-lg: 15px;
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
  await expect(page.locator("#global")).toHaveCSS("border-radius", "11px");
  await expect(page.locator("#global")).toHaveCSS("padding", "12px 16px");
  await expect(page.locator("#global")).toHaveCSS("color", "rgb(7, 8, 9)");
  await expect(page.locator("#global-link")).toHaveCSS("color", "rgb(7, 8, 9)");

  await expect(page.locator("#a")).toHaveCSS("background-color", "rgba(60, 61, 62, 0.4)");
  await expect(page.locator("#a")).toHaveCSS("border-top-color", "rgb(41, 42, 43)");
  await expect(page.locator("#a")).toHaveCSS("border-radius", "15px");
  await expect(page.locator("#a")).toHaveCSS("padding", "12px 16px");
  await expect(page.locator("#a")).toHaveCSS("color", "rgb(47, 48, 49)");
  await expect(page.locator("#a-link")).toHaveCSS("color", "rgb(47, 48, 49)");
  await expect(page.locator("#a-primary")).toHaveCSS("background-color", "rgba(66, 67, 68, 0.6)");
  await expect(page.locator("#a-primary")).toHaveCSS("border-top-color", "rgb(50, 51, 52)");
  await expect(page.locator("#a-error")).toHaveCSS("background-color", "rgba(63, 64, 65, 0.5)");
  await expect(page.locator("#a-error")).toHaveCSS("border-top-color", "rgb(44, 45, 46)");

  await expect(page.locator("#after")).toHaveCSS("background-color", "rgba(20, 21, 22, 0.5)");
  await expect(page.locator("#after")).toHaveCSS("border-top-color", "rgb(1, 2, 3)");
  await expect(page.locator("#after")).toHaveCSS("border-radius", "11px");
  await expect(page.locator("#after")).toHaveCSS("padding", "12px 16px");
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
