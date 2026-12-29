import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openBrowserPreview } from "./browser-preview.mjs";

const outputPath = fileURLToPath(new URL("../../docs/gui.png", import.meta.url));
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
mkdirSync(path.dirname(outputPath), { recursive: true });

const preview = await openBrowserPreview();
try {
  const { browser, url } = preview;
  const context = await browser.newContext({
    viewport: { width: 1280, height: 840 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);

  await page.click('[data-testid="mode-two-player"]');
  await page.waitForSelector(".board-frame");

  const moves = [0, 1, 2, 3, 4, 5, 6, 3, 2, 1, 4, 5, 0, 6, 3, 2];
  for (const col of moves) {
    await page.click(`[data-testid="column-${col}"]`);
    await delay(90);
  }

  await delay(650);
  await page.hover('[data-testid="column-4"]');
  await delay(400);
  await page.screenshot({ path: outputPath, type: "png" });
  console.log(`Saved screenshot to ${outputPath}`);
} finally {
  await preview.close();
}
