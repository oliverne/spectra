import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

const modalMarkup = (id: string, variant = "") => `
  <div id="${id}" class="modal${variant}">
    <a id="${id}-overlay" class="modal-overlay" href="#modals" aria-label="Close"></a>
    <div id="${id}-container" class="modal-container" role="document">
      <div id="${id}-header" class="modal-header">
        <a class="btn btn-clear float-right" href="#modals" aria-label="Close"></a>
        <div class="modal-title h5">Modal title</div>
      </div>
      <div id="${id}-body" class="modal-body">
        <div class="content"><p>This is the content inside the modal.</p></div>
      </div>
      <div id="${id}-footer" class="modal-footer">
        <button class="btn btn-primary" type="button">Share</button>
        <a class="btn btn-link" href="#modals">Close</a>
      </div>
    </div>
  </div>
`;

const fixture = `
  <div id="fixture">
    ${modalMarkup("modal-hidden")}
    ${modalMarkup("modal-active", " active")}
    ${modalMarkup("target-modal")}
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; min-height: 900px; padding: 12px; }
`;

let spectraCss: string;

test.beforeAll(async () => {
  spectraCss = await readFile("dist/spectra.css", "utf8");
});

async function render(page: Page, css: string, additionalCss = "") {
  await page.setContent(`<style>${css}\n${fixtureCss}\n${additionalCss}</style>${fixture}`);
}

test("keeps legacy active, target, size, and fullheight behavior", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#modal-hidden")).toHaveCSS("display", "none");
  await expect(page.locator("#modal-hidden")).toHaveCSS("position", "fixed");
  await expect(page.locator("#modal-hidden")).toHaveCSS("opacity", "0");
  await expect(page.locator("#modal-hidden")).toHaveCSS("align-items", "center");
  await expect(page.locator("#modal-hidden")).toHaveCSS("justify-content", "center");
  await expect(page.locator("#modal-hidden")).toHaveCSS("overflow", "hidden");
  await expect(page.locator("#modal-hidden")).toHaveCSS("padding", "8px");
  await expect(page.locator("#modal-hidden")).toHaveCSS("top", "0px");
  await expect(page.locator("#modal-hidden")).toHaveCSS("right", "0px");
  await expect(page.locator("#modal-hidden")).toHaveCSS("bottom", "0px");
  await expect(page.locator("#modal-hidden")).toHaveCSS("left", "0px");

  await expect(page.locator("#modal-active")).toHaveCSS("display", "flex");
  await expect(page.locator("#modal-active")).toHaveCSS("opacity", "1");
  await expect(page.locator("#modal-active")).toHaveCSS("z-index", "400");
  await expect(page.locator("#modal-active-overlay")).toHaveCSS("display", "block");
  await expect(page.locator("#modal-active-overlay")).toHaveCSS("position", "absolute");
  await expect(page.locator("#modal-active-overlay")).toHaveCSS("cursor", "default");
  await expect(page.locator("#modal-active-overlay")).toHaveCSS(
    "background-color",
    "rgba(9, 9, 11, 0.5)",
  );
  await expect(page.locator("#modal-active-container")).toHaveCSS("display", "flex");
  await expect(page.locator("#modal-active-container")).toHaveCSS("flex-direction", "column");
  await expect(page.locator("#modal-active-container")).toHaveCSS("width", "640px");
  await expect(page.locator("#modal-active-container")).toHaveCSS("max-width", "640px");
  await expect(page.locator("#modal-active-container")).toHaveCSS("padding", "0px 16px");
  await expect(page.locator("#modal-active-container")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
  await expect(page.locator("#modal-active-container")).toHaveCSS("border-radius", "12px");
  await expect(page.locator("#modal-active-container")).toHaveCSS("z-index", "1");
  await expect(page.locator("#modal-active-container")).toHaveCSS("animation-name", "slide-down");
  await expect(page.locator("#modal-active-container")).toHaveCSS("animation-duration", "0.2s");
  await expect(page.locator("#modal-active-container")).toHaveCSS(
    "animation-timing-function",
    "ease",
  );
  await expect(page.locator("#modal-active-container")).toHaveCSS("animation-iteration-count", "1");
  expect(
    await page
      .locator("#modal-active-container")
      .evaluate((element) => getComputedStyle(element).boxShadow),
  ).toContain("rgba(0, 0, 0,");

  const vh = await page.evaluate(() => window.innerHeight);
  await expect(page.locator("#modal-active-container")).toHaveCSS("max-height", `${vh * 0.75}px`);

  await expect(page.locator("#modal-active-header")).toHaveCSS("padding", "16px");
  await expect(page.locator("#modal-active-header")).toHaveCSS("color", "rgb(9, 9, 11)");
  await expect(page.locator("#modal-active-body")).toHaveCSS("padding", "16px");
  await expect(page.locator("#modal-active-body")).toHaveCSS("overflow-y", "auto");
  await expect(page.locator("#modal-active-body")).toHaveCSS("position", "relative");
  await expect(page.locator("#modal-active-footer")).toHaveCSS("padding", "16px");
  await expect(page.locator("#modal-active-footer")).toHaveCSS("text-align", "right");

  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <div id="sm" class="modal modal-sm active">
        <a class="modal-overlay" href="#modals"></a>
        <div id="sm-container" class="modal-container"><div class="modal-body">Small</div></div>
      </div>
      <div id="lg" class="modal modal-lg active">
        <a id="lg-overlay" class="modal-overlay" href="#modals"></a>
        <div id="lg-container" class="modal-container"><div class="modal-body">Large</div></div>
      </div>
      <div id="full" class="modal active">
        <a class="modal-overlay" href="#modals"></a>
        <div id="full-container" class="modal-container modal-fullheight">
          <div class="modal-body">Full height</div>
        </div>
      </div>
    `;
  });

  await expect(page.locator("#sm-container")).toHaveCSS("max-width", "320px");
  await expect(page.locator("#sm-container")).toHaveCSS("padding", "0px 8px");
  await expect(page.locator("#lg-overlay")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator("#lg-container")).toHaveCSS("max-width", "960px");
  await expect(page.locator("#lg-container")).toHaveCSS("box-shadow", "none");
  await expect(page.locator("#full-container")).toHaveCSS("max-height", `${vh}px`);

  await page.goto("about:blank#target-modal");
  await render(page, spectraCss);
  await expect(page.locator("#target-modal")).toHaveCSS("display", "flex");
  await expect(page.locator("#target-modal")).toHaveCSS("opacity", "1");
  await expect(page.locator("#target-modal")).toHaveCSS("z-index", "400");
});

test("binds modal styling to global and nested tokens", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root {
        --spectra-border-radius: 7px;
        --spectra-color-backdrop: rgb(1 2 3 / 50%);
        --spectra-color-background: rgb(10 11 12);
        --spectra-color-dark: rgb(4 5 6);
        --spectra-control-width-lg: 400px;
        --spectra-control-width-md: 300px;
        --spectra-control-width-sm: 200px;
        --spectra-shadow-xl: 0 3px 4px rgb(20 21 22);
        --spectra-space-2: 5px;
        --spectra-space-4: 9px;
        --spectra-z-index-4: 7;
      }
      .theme-a {
        --spectra-border-radius: 13px;
        --spectra-border-radius-lg: 15px;
        --spectra-color-backdrop: rgb(31 32 33 / 60%);
        --spectra-color-background: rgb(40 41 42);
        --spectra-color-dark: rgb(44 45 46);
        --spectra-control-width-lg: 460px;
        --spectra-control-width-md: 360px;
        --spectra-control-width-sm: 260px;
        --spectra-shadow-xl: 0 5px 6px rgb(50 51 52);
        --spectra-space-2: 25px;
        --spectra-space-4: 35px;
        --spectra-z-index-4: 9;
      }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <div id="global-modal" class="modal active">
        <a id="global-overlay" class="modal-overlay" href="#modals"></a>
        <div id="global-container" class="modal-container">
          <div id="global-header" class="modal-header">Global</div>
        </div>
      </div>
      <div class="theme-a">
        <div id="a-modal" class="modal active">
          <a id="a-overlay" class="modal-overlay" href="#modals"></a>
          <div id="a-container" class="modal-container modal-fullheight">
            <div id="a-header" class="modal-header">Theme A</div>
          </div>
        </div>
      </div>
      <div id="after-modal" class="modal active">
        <a id="after-overlay" class="modal-overlay" href="#modals"></a>
        <div id="after-container" class="modal-container">
          <div id="after-header" class="modal-header">After</div>
        </div>
      </div>
      <div id="sm-modal" class="modal modal-sm active">
        <div id="sm-container" class="modal-container"><div class="modal-body">Small</div></div>
      </div>
      <div id="lg-modal" class="modal modal-lg active">
        <a id="lg-overlay" class="modal-overlay" href="#modals"></a>
        <div id="lg-container" class="modal-container"><div class="modal-body">Large</div></div>
      </div>
    `;
  });

  await expect(page.locator("#global-modal")).toHaveCSS("padding", "5px");
  await expect(page.locator("#global-modal")).toHaveCSS("z-index", "7");
  await expect(page.locator("#global-overlay")).toHaveCSS("background-color", "rgba(1, 2, 3, 0.5)");
  await expect(page.locator("#global-container")).toHaveCSS("border-radius", "11px");
  await expect(page.locator("#global-container")).toHaveCSS("max-width", "300px");
  await expect(page.locator("#global-container")).toHaveCSS("padding", "0px 9px");
  await expect(page.locator("#global-header")).toHaveCSS("padding", "9px");
  await expect(page.locator("#global-header")).toHaveCSS("color", "rgb(4, 5, 6)");
  expect(
    await page
      .locator("#global-container")
      .evaluate((element) => getComputedStyle(element).boxShadow),
  ).toContain("20, 21, 22");

  await expect(page.locator("#a-modal")).toHaveCSS("padding", "25px");
  await expect(page.locator("#a-modal")).toHaveCSS("z-index", "9");
  await expect(page.locator("#a-overlay")).toHaveCSS("background-color", "rgba(31, 32, 33, 0.6)");
  await expect(page.locator("#a-container")).toHaveCSS("border-radius", "15px");
  await expect(page.locator("#a-container")).toHaveCSS("max-width", "360px");
  await expect(page.locator("#a-container")).toHaveCSS("padding", "0px 35px");
  const vh = await page.evaluate(() => window.innerHeight);
  await expect(page.locator("#a-container")).toHaveCSS("max-height", `${vh}px`);
  await expect(page.locator("#a-header")).toHaveCSS("padding", "35px");
  await expect(page.locator("#a-header")).toHaveCSS("color", "rgb(44, 45, 46)");
  expect(
    await page.locator("#a-container").evaluate((element) => getComputedStyle(element).boxShadow),
  ).toContain("50, 51, 52");

  await expect(page.locator("#sm-container")).toHaveCSS("max-width", "200px");
  await expect(page.locator("#sm-container")).toHaveCSS("padding", "0px 5px");
  await expect(page.locator("#lg-overlay")).toHaveCSS("background-color", "rgb(10, 11, 12)");
  await expect(page.locator("#lg-container")).toHaveCSS("max-width", "400px");

  await expect(page.locator("#after-modal")).toHaveCSS("padding", "5px");
  await expect(page.locator("#after-container")).toHaveCSS("max-width", "300px");
  await expect(page.locator("#after-header")).toHaveCSS("padding", "9px");
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .modal.active { display: block; opacity: .9; padding: 1px; }
      .modal.active .modal-overlay { background: rgb(1 2 3); }
      .modal-container { border-radius: 9px; max-width: 200px; }
      .modal-container .modal-header { padding: 2px; }
    `,
  );

  await expect(page.locator("#modal-active")).toHaveCSS("display", "block");
  await expect(page.locator("#modal-active")).toHaveCSS("opacity", "0.9");
  await expect(page.locator("#modal-active")).toHaveCSS("padding", "1px");
  await expect(page.locator("#modal-active-overlay")).toHaveCSS("background-color", "rgb(1, 2, 3)");
  await expect(page.locator("#modal-active-container")).toHaveCSS("border-radius", "9px");
  await expect(page.locator("#modal-active-container")).toHaveCSS("max-width", "200px");
  await expect(page.locator("#modal-active-header")).toHaveCSS("padding", "2px");
});
