import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { preview } from "vite";

export async function openBrowserPreview() {
  const executablePath = [
    process.env.CHROMIUM_PATH,
    chromium.executablePath(),
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
  ].filter(Boolean).find((candidate) => existsSync(candidate));
  if (!executablePath) {
    throw new Error("Install Chromium with playwright-core or set CHROMIUM_PATH.");
  }

  const server = await preview({
    root: fileURLToPath(new URL("../", import.meta.url)),
    preview: { host: "127.0.0.1", port: 0, strictPort: true },
  });
  try {
    const browser = await chromium.launch({
      executablePath,
      headless: true,
      args: ["--no-sandbox", "--disable-dev-shm-usage", "--force-color-profile=srgb"],
    });
    const { port } = server.httpServer.address();
    return {
      browser,
      url: `http://127.0.0.1:${port}/`,
      async close() {
        try {
          await browser.close();
        } finally {
          await server.close();
        }
      },
    };
  } catch (error) {
    await server.close();
    throw error;
  }
}
