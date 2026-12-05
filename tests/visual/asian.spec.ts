import { readFile } from "node:fs/promises";
import { expect, type Page, test } from "@playwright/test";

const fixture = `
  <div id="fixture">
    <div id="zh" lang="zh">
      <span id="zh-span">zh</span>
      <ins id="zh-ins">inserted</ins>
      <u id="zh-u">under</u>
      <del id="zh-del-1">a</del><del id="zh-del-2">b</del>
    </div>
    <div id="ja" lang="ja">
      <ins id="ja-ins">inserted</ins>
      <u id="ja-u">under</u>
      <del id="ja-del-1">a</del><del id="ja-del-2">b</del>
    </div>
    <div id="ko" lang="ko"><span id="ko-span">ko</span></div>
    <div id="zh-hant" lang="zh-Hant"><span id="zh-hant-span">zh-Hant</span></div>
    <div id="zh-hans" lang="zh-Hans"><span id="zh-hans-span">zh-Hans</span></div>
    <span id="class-zh" class="lang-zh">zh</span>
    <span id="class-zh-hant" class="lang-zh-hant">zh-Hant</span>
    <span id="class-zh-hans" class="lang-zh-hans">zh-Hans</span>
    <span id="class-ja" class="lang-ja">ja</span>
    <span id="class-ko" class="lang-ko">ko</span>
    <div id="class-cjk" class="lang-cjk">
      <ins id="cjk-ins">inserted</ins>
      <del id="cjk-del-1">a</del><del id="cjk-del-2">b</del>
    </div>
  </div>
`;

const fixtureCss = `
  #fixture { background: #fff; padding: 12px; width: 640px; }
`;

let spectraCss: string;

test.beforeAll(async () => {
  spectraCss = await readFile("dist/spectra.css", "utf8");
});

async function render(page: Page, css: string, additionalCss = "") {
  await page.setContent(`<style>${css}\n${fixtureCss}\n${additionalCss}</style>${fixture}`);
}

test("applies language element font families from the root", async ({ page }) => {
  await render(page, spectraCss);
  await page.evaluate(() => {
    document.documentElement.lang = "ja";
  });

  const spectraFont = await page.evaluate(
    () => getComputedStyle(document.documentElement).fontFamily,
  );
  expect(spectraFont).toContain("Hiragino Sans");
});

test("keeps CJK language classes and CJK punctuation rules", async ({ page }) => {
  await render(page, spectraCss);

  await expect(page.locator("#class-ja")).toHaveCSS("font-family", /Hiragino Sans/);
  await expect(page.locator("#class-ko")).toHaveCSS("font-family", /Malgun Gothic/);
  await expect(page.locator("#class-zh")).toHaveCSS("font-family", /PingFang SC/);
  await expect(page.locator("#class-zh-hant")).toHaveCSS("font-family", /PingFang TC/);
  await expect(page.locator("#class-zh-hans")).toHaveCSS("font-family", /PingFang SC/);
  await expect(page.locator("#ja-ins")).toHaveCSS("border-bottom-style", "solid");
  await expect(page.locator("#ja-ins")).toHaveCSS("border-bottom-width", "1px");
  await expect(page.locator("#ja-u")).toHaveCSS("text-decoration-line", "none");
  await expect(page.locator("#ja-del-2")).toHaveCSS("margin-left", "1.75px");
});

test("supports global and nested CJK font-family token overrides", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      :root { --spectra-font-family-cjk-ja: "Custom JA", sans-serif; }
      .theme-a { --spectra-font-family-cjk-ja: "Theme A JA", serif; }
    `,
  );
  await page.locator("#fixture").evaluate((element) => {
    element.innerHTML = `
      <span id="global-ja" class="lang-ja">ja</span>
      <div class="theme-a"><span id="a-ja" class="lang-ja">ja</span></div>
      <span id="ko" class="lang-ko">ko</span>
      <span id="after-ja" class="lang-ja">ja</span>
    `;
  });

  await expect(page.locator("#global-ja")).toHaveCSS("font-family", /Custom JA/);
  await expect(page.locator("#a-ja")).toHaveCSS("font-family", /Theme A JA/);
  await expect(page.locator("#ko")).toHaveCSS("font-family", /Malgun Gothic/);
  await expect(page.locator("#after-ja")).toHaveCSS("font-family", /Custom JA/);
});

test("preserves a later external override", async ({ page }) => {
  await render(
    page,
    spectraCss,
    `
      .lang-ja { font-family: monospace; }
      :lang(ja) ins { border-bottom-width: 7px; }
    `,
  );

  await expect(page.locator("#class-ja")).toHaveCSS("font-family", "monospace");
  await expect(page.locator("#ja-ins")).toHaveCSS("border-bottom-width", "7px");
});
