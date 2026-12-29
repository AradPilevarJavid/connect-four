import { spawn } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const desktopDir = path.resolve(__dirname, "..");
const outputPath = path.resolve(desktopDir, "..", "docs", "gui.png");
const port = 4173;
const url = `http://127.0.0.1:${port}/`;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function findChromium() {
  const candidates = [
    process.env.CHROMIUM_PATH,
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    path.join(
      os.homedir(),
      ".cache/ms-playwright/chromium-1260/chrome-linux64/chrome",
    ),
    path.join(
      os.homedir(),
      ".cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell",
    ),
  ].filter(Boolean);
  return candidates.find((candidate) => existsSync(candidate));
}

async function waitForServer(target) {
  for (let attempt = 0; attempt < 150; attempt += 1) {
    try {
      const response = await fetch(target);
      if (response.ok) return;
    } catch {
      // Server is still starting.
    }
    await delay(200);
  }
  throw new Error("Timed out waiting for the preview server.");
}

const executablePath = findChromium();
if (!executablePath) {
  throw new Error("Could not find Chromium. Set CHROMIUM_PATH to a Chromium executable.");
}

mkdirSync(path.dirname(outputPath), { recursive: true });

const server = spawn(
  "npm",
  ["run", "preview", "--", "--host", "127.0.0.1", "--port", String(port), "--strictPort"],
  { cwd: desktopDir, stdio: ["ignore", "pipe", "pipe"] },
);
let serverLog = "";
server.stdout.on("data", (chunk) => {
  serverLog += chunk.toString();
});
server.stderr.on("data", (chunk) => {
  serverLog += chunk.toString();
});

let browser;
try {
  await waitForServer(url);

  browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--force-color-profile=srgb"],
  });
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
} catch (error) {
  if (serverLog.trim()) console.error(serverLog);
  throw error;
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
