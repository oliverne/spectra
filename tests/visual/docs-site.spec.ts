import { readFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { expect, test } from "@playwright/test";

const docsDist = path.resolve("docs/dist");

const mimeTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".json": "application/json; charset=utf-8",
};

let server: Server;
let baseUrl = "";

test.beforeAll(async () => {
  server = createServer(async (req, res) => {
    const reqPath = (req.url || "/").split("?")[0];
    const normalized = path.posix.normalize(reqPath).replace(/^\/+/, "");
    const candidates = [
      path.join(docsDist, normalized),
      path.join(docsDist, normalized, "index.html"),
    ];

    for (const candidate of candidates) {
      if (!candidate.startsWith(docsDist)) continue;
      try {
        const content = await readFile(candidate);
        const ext = path.extname(candidate);
        res.writeHead(200, { "content-type": mimeTypes[ext] || "application/octet-stream" });
        res.end(content);
        return;
      } catch {
        // Try next candidate
      }
    }

    res.writeHead(404);
    res.end("Not found");
  });

  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });
  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}`;
});

test.afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

const routesToCheck = [
  "/",
  "/tokens/",
  "/docs/getting-started/",
  "/docs/elements/buttons/",
  "/docs/components/calendars/",
  "/docs/rtl/rtl/",
];

test("renders key EN routes with zero console/page errors and no horizontal overflow", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(`console.error: ${msg.text()}`);
    }
  });

  await page.setViewportSize({ width: 1280, height: 800 });
  for (const route of routesToCheck) {
    const response = await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" });
    expect(response?.status(), route).toBe(200);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `desktop overflow on ${route}`).toBeLessThanOrEqual(1);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/", "/tokens/", "/docs/elements/buttons/"]) {
    await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `mobile overflow on ${route}`).toBeLessThanOrEqual(1);
  }

  expect(errors).toEqual([]);
});

test("enforces restrained desktop width, light-only chrome, Preview/Code tabs, and merged Tokens & Gallery", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });

  // No language switcher or dark mode toggle
  await expect(page.locator("[data-lang-switch]")).toHaveCount(0);
  await expect(page.locator("[data-shell-theme-toggle]")).toHaveCount(0);

  // Restrained desktop max-width (<= 1024px)
  const headerWidth = await page
    .locator(".shell-header-inner")
    .evaluate((el) => el.getBoundingClientRect().width);
  expect(headerWidth).toBeLessThanOrEqual(1024);

  // Preview/Code tabs toggle
  const firstCard = page.locator("[data-preview-card]").first();
  await expect(firstCard).toHaveAttribute("data-mode", "preview");
  await firstCard.locator('[data-tab="code"]').click();
  await expect(firstCard).toHaveAttribute("data-mode", "code");
  await firstCard.locator('[data-tab="preview"]').click();
  await expect(firstCard).toHaveAttribute("data-mode", "preview");

  // Merged Tokens & Gallery page updates all preview iframes
  await page.goto(`${baseUrl}/tokens/`, { waitUntil: "networkidle" });
  const iframes = page.locator("iframe[data-preview-iframe]");
  expect(await iframes.count()).toBeGreaterThanOrEqual(5);

  const firstIframe = iframes.first();
  await expect(firstIframe).toBeVisible();

  await page.locator("#tok-primary").fill("#e11d48");
  await page.locator("#tok-primary").dispatchEvent("input");

  await expect
    .poll(async () => {
      return firstIframe.evaluate((el: HTMLIFrameElement) =>
        el.contentDocument?.documentElement.style.getPropertyValue("--spectra-color-primary"),
      );
    })
    .toBe("#e11d48");
});
