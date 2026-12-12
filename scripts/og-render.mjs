// Render scripts/og-preview.html, served by the dev server, into public/og.png at 1200x630.
// Usage: npm run dev, then node scripts/og-render.mjs [port]
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const port = process.argv[2] ?? "8080";
const out = fileURLToPath(new URL("../public/og.png", import.meta.url));

// playwright-core is not a project dependency; one must be installed when this script runs
let chromium;
try {
  ({ chromium } = await import(createRequire(import.meta.url).resolve("playwright-core")));
} catch {
  console.error("playwright-core not found: npm i --no-save playwright-core, then run again");
  process.exit(1);
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const page = await context.newPage();
await page.goto(`http://localhost:${port}/scripts/og-preview.html`, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(400);
await page.screenshot({ path: out });
await browser.close();
console.log("rendered", out);
