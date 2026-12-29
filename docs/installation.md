# Installation and troubleshooting

## Install a release

Download the installer for your platform and `SHA256SUMS` from [GitHub Releases](https://github.com/AradPilevarJavid/connect-four/releases).

| Platform | Setup |
| --- | --- |
| Debian-based Linux, x86-64 | Run `sudo apt install ./com.connectfour.desktop_1.0.0_amd64.deb` from the download directory. The package uses the system GTK 3 and WebKitGTK 4.1 libraries. |
| Fedora, x86-64 | Run `sudo dnf install ./com.connectfour.desktop-1.0.0-1.x86_64.rpm` from the download directory. |
| Arch and other Linux distributions, x86-64 | Run `chmod +x com.connectfour.desktop_1.0.0_amd64.AppImage`, then open it. If FUSE is unavailable, try passing `--appimage-extract-and-run`. |
| Windows, x86-64 | Run the NSIS `-setup.exe` installer. The app requires Microsoft Edge WebView2. |
| macOS, Intel or Apple Silicon | Open the universal `.dmg` and drag Connect Four to Applications. Release builds use ad-hoc signing and may require approval in Privacy & Security. Windows installers are unsigned and may show a SmartScreen prompt. |

On Linux, use `sha256sum --check --ignore-missing SHA256SUMS` in the download directory. On macOS, use `shasum -a 256 "filename.dmg"` and compare the result to its line in the manifest. On Windows, use `Get-FileHash ".\\filename-setup.exe" -Algorithm SHA256` in PowerShell and compare its hash to the manifest.

Linux packages were built locally. The Debian bundle's executable was also smoke-tested in a nested Hyprland session. The Windows and macOS installers are targets of the GitHub Actions matrix and await a hosted build and runtime verification. See [Tauri distribution](https://v2.tauri.app/distribute/) and [macOS signing](https://v2.tauri.app/distribute/sign/macos/).

## Build from source

The desktop requires Node.js 22.13+ on the 22.x line or Node.js 24+, npm, and Rust 1.92 or newer. Install the platform prerequisites first.

| Platform | Build prerequisites |
| --- | --- |
| Debian / Ubuntu | `build-essential`, `pkg-config`, `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `libssl-dev`, `libayatana-appindicator3-dev`, and `librsvg2-dev`. AppImage packaging also uses `patchelf` and FUSE 2, named `libfuse2t64` on Ubuntu 24.04. |
| Arch Linux | `base-devel`, `webkit2gtk-4.1`, `gtk3`, `openssl`, `libayatana-appindicator`, and `librsvg`. |
| Windows | Visual Studio Build Tools with Desktop development with C++, Windows SDK, Rust's MSVC toolchain, and WebView2. |
| macOS | Xcode Command Line Tools via `xcode-select --install`. Universal bundles require Rust targets `aarch64-apple-darwin` and `x86_64-apple-darwin`. |

See the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) for platform setup details.

```sh
cd desktop
npm ci
npm run tauri dev
npm run tauri build
```

The Linux workflow builds on Ubuntu 24.04. Systems with older WebKitGTK or glibc may need a source build. With Make and Python 3 installed, `make` from the repo root installs project dependencies with mirror fallbacks and launches the desktop.

### Python interfaces

The terminal game uses the standard library. Pygame is optional and supports the legacy graphical interface.

```sh
cd src
python main.py --mode tui
```

For the legacy interface, run `make pygame` from the root or install `requirements.txt` in a virtual environment and run `python main.py --mode pygame` from `src/`.

## Troubleshooting

- **Vite port 1420 is occupied.** Close the other dev server and run `npm run tauri dev` from `desktop/`. That command starts and stops Vite with the native dev application.
- **Launcher opens an older build.** The Python launcher prefers a standalone binary in `desktop/src-tauri/target/release/` and uses the Tauri dev runner when no release binary is available. For development, call `npm run tauri dev` directly. For a custom production executable, set `CONNECT_FOUR_TAURI_BIN` to its absolute path.
- **A Wayland launcher shows the wrong icon.** The window app ID, desktop-entry basename, and `StartupWMClass` use `com.connectfour.desktop`. The entry's `Icon=connect-four-desktop` resolves through hicolor. Check the system application directory and `${XDG_DATA_HOME:-$HOME/.local/share}/applications` for stale overrides. A Hyprland window rule can match the class reported by `hyprctl clients`.
- **The desktop and terminal show different saves.** Tauri uses an app-data directory such as `~/.local/share/com.connectfour.desktop/` on Linux, `~/Library/Application Support/com.connectfour.desktop/` on macOS, or `%APPDATA%\\com.connectfour.desktop\\` on Windows. The Python modes use their working directory.
- **Chromium checks cannot find a browser.** Run `npx playwright-core install chromium` in `desktop/`, or set `CHROMIUM_PATH` to a system installation.
