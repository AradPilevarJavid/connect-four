import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const desktopDir = path.resolve(__dirname, "..");
const source = path.join(desktopDir, "src-tauri", "app-icon.svg");
const iconsDir = path.join(desktopDir, "src-tauri", "icons");
const tauri = path.join(desktopDir, "node_modules", ".bin", "tauri");

function run(command, args) {
  const result = spawnSync(command, args, { cwd: desktopDir, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} exited with code ${result.status}`);
  }
}

run(tauri, ["icon", source]);

// Tauri names the 256x256 PNG `128x128@2x.png`; Linux hicolor needs a plain
// 256x256 entry too. Keep both so the bundler and the desktop entry can find it.
copyFileSync(
  path.join(iconsDir, "128x128@2x.png"),
  path.join(iconsDir, "256x256.png"),
);

const smallIcon = path.join(iconsDir, "16x16.png");
if (existsSync(smallIcon)) {
  // 16x16 is generated from the source SVG when rsvg-convert is available.
  const renderer = spawnSync("rsvg-convert", ["--version"], { stdio: "ignore" });
  if (!renderer.error && renderer.status === 0) {
    run("rsvg-convert", [
      "-w",
      "16",
      "-h",
      "16",
      source,
      "-o",
      smallIcon,
    ]);
  }
}

for (const mobileDir of ["android", "ios"]) {
  rmSync(path.join(iconsDir, mobileDir), { recursive: true, force: true });
}

console.log("Generated desktop icons from src-tauri/app-icon.svg");
