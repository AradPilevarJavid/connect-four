import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const desktopDir = path.resolve(__dirname, "..");
const port = 4174;
const url = `http://127.0.0.1:${port}/`;

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function findChromium() {
  const candidates = [
    process.env.CHROMIUM_PATH,
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    path.join(os.homedir(), ".cache/ms-playwright/chromium-1260/chrome-linux64/chrome"),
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

async function getActiveState(page) {
  return page.evaluate(() => {
    const labels = Array.from(document.querySelectorAll(".board-labels span"));
    const activeButtons = Array.from(document.querySelectorAll(".column-btn.active")).map((button) =>
      Number(button.getAttribute("data-col")),
    );
    const ghostCell = document.querySelector(".disc.ghost")?.closest(".cell");
    const focused = document.activeElement;
    const focusedCol =
      focused instanceof HTMLElement && focused.classList.contains("column-btn")
        ? Number(focused.getAttribute("data-col"))
        : null;
    return {
      label: labels.findIndex((label) => label.classList.contains("active")),
      activeButtons,
      ghost: ghostCell ? Number(ghostCell.getAttribute("data-col")) : null,
      focusedCol,
      focusVisibleCols: Array.from(
        document.querySelectorAll(".column-btn:focus-visible"),
      ).map((button) => Number(button.getAttribute("data-col"))),
    };
  });
}

async function waitForActive(page, col, { ghost = true } = {}) {
  await page.waitForFunction(
    ({ col, ghost }) => {
      const activeButtons = Array.from(document.querySelectorAll(".column-btn.active")).map(
        (button) => Number(button.getAttribute("data-col")),
      );
      if (activeButtons.length !== 1 || activeButtons[0] !== col) return false;
      const labels = Array.from(document.querySelectorAll(".board-labels span"));
      if (labels.findIndex((label) => label.classList.contains("active")) !== col) return false;
      if (!ghost) return true;
      const ghostCell = document.querySelector(".disc.ghost")?.closest(".cell");
      return Boolean(ghostCell) && Number(ghostCell.getAttribute("data-col")) === col;
    },
    { col, ghost },
    { timeout: 3000 },
  );
  return getActiveState(page);
}

async function columnBox(page, col) {
  const box = await page.locator(`[data-testid="column-${col}"]`).boundingBox();
  assert.ok(box, `column-${col} should have a bounding box`);
  return {
    x: box.x + box.width / 2,
    top: box.y + 4,
    middle: box.y + box.height / 2,
    bottom: box.y + box.height - 4,
  };
}

const executablePath = findChromium();
if (!executablePath) {
  throw new Error("Could not find Chromium. Set CHROMIUM_PATH to a Chromium executable.");
}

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
  const context = await browser.newContext({ viewport: { width: 1280, height: 840 } });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.click('[data-testid="mode-two-player"]');
  await page.waitForSelector(".board-frame");

  const col3 = await columnBox(page, 3);
  const col4 = await columnBox(page, 4);
  const col5 = await columnBox(page, 5);

  await page.mouse.move(col3.x, col3.top);
  await waitForActive(page, 3);

  const gapY = await page.evaluate(() => {
    const topCell = document.querySelector('.cell[data-row="0"][data-col="3"]')?.getBoundingClientRect();
    const nextCell = document.querySelector('.cell[data-row="1"][data-col="3"]')?.getBoundingClientRect();
    if (!topCell || !nextCell) return null;
    return (topCell.bottom + nextCell.top) / 2;
  });
  assert.ok(gapY !== null, "expected cell gap coordinates");
  await page.mouse.move(col3.x, gapY);
  await waitForActive(page, 3);
  await page.mouse.move(col3.x, col3.middle);
  await waitForActive(page, 3);
  await page.mouse.move(col3.x, col3.bottom);
  await waitForActive(page, 3);

  await page.mouse.move(col4.x, col4.middle);
  let state = await waitForActive(page, 4);
  assert.deepEqual(state.activeButtons, [4]);
  await delay(450);
  await waitForActive(page, 4);

  await page.mouse.click(col4.x, col4.middle);
  await page.waitForFunction(
    () =>
      document.querySelectorAll(
        '.cell[data-col="4"] .disc:not(.ghost)',
      ).length === 1,
  );
  await waitForActive(page, 4);

  await page.keyboard.press("ArrowLeft");
  state = await waitForActive(page, 3);
  assert.equal(state.focusedCol, 3, "keyboard navigation should focus active column");
  assert.deepEqual(state.focusVisibleCols, [3], "focus ring should match active column");

  await page.keyboard.press("ArrowLeft");
  await waitForActive(page, 2);
  await page.keyboard.press("ArrowRight");
  await waitForActive(page, 3);

  await page.keyboard.press("Enter");
  await page.waitForFunction(
    () => document.querySelectorAll('.cell[data-col="3"] .disc:not(.ghost)').length === 1,
  );
  await waitForActive(page, 3);

  await page.mouse.move(col5.x, col5.middle);
  state = await waitForActive(page, 5);
  assert.equal(state.focusedCol, null, "pointer selection should clear stale column focus");
  assert.deepEqual(state.focusVisibleCols, [], "pointer selection should not show stale focus ring");
  await page.mouse.move(col5.x, col5.top);
  await waitForActive(page, 5);
  await page.mouse.move(col5.x, col5.bottom);
  await waitForActive(page, 5);

  await page.keyboard.press("ArrowLeft");
  state = await waitForActive(page, 4);
  assert.equal(state.focusedCol, 4);
  assert.deepEqual(state.focusVisibleCols, [4]);
  await page.mouse.move(col5.x, col5.middle);
  await waitForActive(page, 4);

  await page.getByRole("button", { name: "Save" }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("status").filter({ hasText: "Game saved" }).waitFor();
  assert.equal(await page.locator(".cell .disc:not(.ghost)").count(), 2);
  await page.getByRole("button", { name: "Menu" }).focus();
  await page.keyboard.press("Enter");
  await page.getByTestId("mode-two-player").click();

  await page.setViewportSize({ width: 390, height: 700 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  for (const key of ["1", "2", "1", "2", "1", "2", "1"]) {
    await page.keyboard.press(key);
  }
  await page.getByRole("dialog", { name: "Player 1 wins!" }).waitFor();
  assert.equal(await page.locator(".cell.winning").count(), 4);
  assert.ok(await page.locator(".dropping").evaluate(
    (disc) => parseFloat(getComputedStyle(disc).animationDuration) < 0.001,
  ));
  await page.keyboard.press("Enter");
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  assert.equal(await page.locator(".cell .disc:not(.ghost)").count(), 0);
  await page.setViewportSize({ width: 1280, height: 840 });

  await page.reload({ waitUntil: "networkidle" });
  await page.click('[data-testid="mode-computer"]');
  await page.waitForSelector(".board-frame");
  const aiCol = await columnBox(page, 3);
  await page.mouse.move(aiCol.x, aiCol.middle);
  await waitForActive(page, 3);
  await page.mouse.click(aiCol.x, aiCol.middle);
  await page.waitForFunction(
    () => document.querySelectorAll(".cell .disc:not(.ghost)").length === 2,
    undefined,
    { timeout: 10000 },
  );
  state = await waitForActive(page, 3);
  assert.deepEqual(state.activeButtons, [3]);
  assert.equal(state.ghost, 3);

  await page.keyboard.press("Escape");
  await page.getByText("AI settings", { exact: true }).click();
  await page.getByRole("group", { name: "Computer 1" }).getByLabel("Difficulty").selectOption("easy");
  await page.getByRole("group", { name: "Computer 2" }).getByLabel("Difficulty").selectOption("easy");
  await page.getByTestId("mode-ai-vs-ai").click();
  await page.waitForFunction(
    () => document.querySelectorAll(".cell .disc:not(.ghost)").length >= 2,
  );
  await page.getByTestId("player-card-0").getByText("MCTS · easy").waitFor();
  await page.getByTestId("player-card-1").getByText("Minimax · easy").waitFor();
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByTestId("continue-game").click();
  await page.getByTestId("player-card-0").getByText("MCTS · easy").waitFor();

  console.log("UI interaction tests passed.");
} catch (error) {
  if (serverLog.trim()) console.error(serverLog);
  throw error;
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
