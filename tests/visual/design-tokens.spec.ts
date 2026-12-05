import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

let spectraCss: string;

test.beforeAll(async () => {
  spectraCss = await readFile("dist/spectra.css", "utf8");
});

async function render(page: Page, html: string, additionalCss = "") {
  await page.setContent(`<style>${spectraCss}\n${additionalCss}</style>${html}`);
}

test("applies shadcn/ui-inspired 16px root, neutral colors, and typography defaults", async ({
  page,
}) => {
  await render(
    page,
    `
      <main id="root-sample">
        <h1 id="h1">Dashboard</h1>
        <p id="p">Neutral monochrome business UI.</p>
        <a id="a" href="#test">Action Link</a>
        <button id="btn" class="btn">Outline</button>
        <button id="btn-primary" class="btn btn-primary">Primary</button>
        <input id="input" class="form-input" type="text" placeholder="Search..." />
        <div id="card" class="card"><div class="card-body">Card content</div></div>
      </main>
    `,
  );

  await expect(page.locator("html")).toHaveCSS("font-size", "16px");
  await expect(page.locator("body")).toHaveCSS("font-size", "14px");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator("body")).toHaveCSS("color", "rgb(9, 9, 11)");

  await expect(page.locator("#h1")).toHaveCSS("font-size", "36px");
  await expect(page.locator("#h1")).toHaveCSS("font-weight", "700");

  await expect(page.locator("#btn")).toHaveCSS("height", "36px");
  await expect(page.locator("#btn")).toHaveCSS("border-radius", "8px");
  await expect(page.locator("#btn")).toHaveCSS("border-top-color", "rgb(228, 228, 231)");
  await expect(page.locator("#btn")).toHaveCSS("color", "rgb(9, 9, 11)");

  await expect(page.locator("#btn-primary")).toHaveCSS("background-color", "rgb(24, 24, 27)");
  await expect(page.locator("#btn-primary")).toHaveCSS("color", "rgb(250, 250, 250)");

  await expect(page.locator("#input")).toHaveCSS("height", "36px");
  await expect(page.locator("#input")).toHaveCSS("border-radius", "8px");
  await expect(page.locator("#input")).toHaveCSS("border-top-color", "rgb(228, 228, 231)");

  await expect(page.locator("#card")).toHaveCSS("border-radius", "12px");
  await expect(page.locator("#card")).toHaveCSS("border-top-color", "rgb(228, 228, 231)");
});

test("supports global and scoped runtime token overrides without rebuild", async ({ page }) => {
  await render(
    page,
    `
      <button id="global-btn" class="btn btn-primary">Global</button>
      <div class="ocean-scope">
        <button id="scoped-btn" class="btn btn-primary">Scoped</button>
      </div>
    `,
    `
      :root {
        --spectra-color-primary: #0f172a;
        --spectra-border-radius: 10px;
      }
      .ocean-scope {
        --spectra-color-primary: #0284c7;
        --spectra-border-radius: 4px;
      }
    `,
  );

  await expect(page.locator("#global-btn")).toHaveCSS("background-color", "rgb(15, 23, 42)");
  await expect(page.locator("#global-btn")).toHaveCSS("border-radius", "10px");
  await expect(page.locator("#scoped-btn")).toHaveCSS("background-color", "rgb(2, 132, 199)");
  await expect(page.locator("#scoped-btn")).toHaveCSS("border-radius", "4px");
});
