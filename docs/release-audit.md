# Release audit

## Dependencies and licenses

Connect Four uses the [MIT license](../LICENSE). The desktop installer includes the project license, the React, React DOM, and Scheduler MIT notices, both Tauri JavaScript API license texts, and the SIL Open Font License texts from JetBrains Mono and Space Grotesk. The optional Pygame 2.6.1 package declares LGPL licensing and is installed separately from the desktop application.

Cargo package metadata for the Linux target was reviewed. The graph declares predominantly MIT and Apache-2.0 terms, with additional licenses including BSD, Unicode-3.0, MPL-2.0, Zlib, and ISC. The Rust lockfile records the exact dependencies and their source registry. The Debian package uses distribution-provided GTK and WebKitGTK. AppImage bundles system libraries, so review the license texts and source obligations of the final distributor's AppImage contents before external redistribution. Windows signing and macOS notarization require distributor credentials.

- `npm audit` reported zero known vulnerabilities after the Vitest upgrade.
- Comparing the Cargo lockfile with the downloaded OSV crates.io advisory archive produced no matching published advisory ranges.
- The PyPI metadata for Pygame 2.6.1 listed no vulnerabilities for that release.

## Repository and local verification

- Gitleaks scanned local Git refs with secret values redacted and found zero matches. The audit also checked tracked and historical paths for save files, environment files, and key material.
- Existing author and committer metadata contains two email addresses outside GitHub's noreply domain. Review that publication choice before making a private repository public.
- Local dependencies, build outputs, save data, virtual environments, environment files, benchmarks in progress, and staged installers are excluded by `.gitignore`. The published benchmark JSON, chart, and gameplay GIF are intentional documentation assets.
- The Debian package contains the matching Wayland desktop entry, hicolor icons, and desktop frontend notices. Its native application mapped as `com.connectfour.desktop` on nested Hyprland. The Tauri development build and AppImage used the same app ID on KDE Wayland. Native WebKit automation passed pointer and keyboard selection, save, and AI autoplay checks against the extracted Debian executable.
- A fresh local clone passed the Python, TypeScript, Chromium, and Rust checks after installing the locked dependencies. The Python launcher started the native Tauri development build with an isolated data directory. A scripted TUI match and a Pygame startup smoke also passed.
- The workflow passed `actionlint`. Hosted Windows and macOS builds, device-level installation checks, and publication remain release gates.
