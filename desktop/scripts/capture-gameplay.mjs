import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { openBrowserPreview } from "./browser-preview.mjs";

const output = fileURLToPath(new URL("../../docs/gameplay.gif", import.meta.url));
const frames = mkdtempSync(path.join(tmpdir(), "connect-four-preview-"));
try {
  const preview = await openBrowserPreview();
  try {
    const page = await preview.browser.newPage({ viewport: { width: 1100, height: 750 } });
    await page.goto(preview.url, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.getByTestId("mode-two-player").click();

    let frame = 0;
    async function capture(count) {
      for (let i = 0; i < count; i += 1) {
        const name = String(frame++).padStart(3, "0");
        await page.screenshot({ path: path.join(frames, `${name}.png`) });
        await page.waitForTimeout(55);
      }
    }

    await capture(7);
    for (const col of [3, 4, 3, 4, 3, 4, 3]) {
      await page.getByTestId(`column-${col}`).click();
      await capture(6);
    }
    await page.getByRole("dialog", { name: "Player 1 wins!" }).waitFor();
    await capture(12);
  } finally {
    await preview.close();
  }

  execFileSync("ffmpeg", [
    "-hide_banner", "-loglevel", "error", "-y", "-framerate", "12",
    "-i", path.join(frames, "%03d.png"),
    "-filter_complex",
    "scale=850:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle",
    "-loop", "0", output,
  ], { stdio: "inherit" });
  console.log(`Saved ${output}`);
} finally {
  rmSync(frames, { force: true, recursive: true });
}
