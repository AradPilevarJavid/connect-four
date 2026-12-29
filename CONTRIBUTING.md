# Contributing

Open an issue for substantial gameplay or architecture changes. For bug reports, include the interface, platform, version or commit, and the shortest steps to reproduce the issue. Screenshots are helpful for desktop layout bugs. Use a redacted sample if a save is needed to reproduce a problem.

## Checks

Follow the [source installation guide](docs/installation.md), then run these from the repository root.

```sh
make test
ruff check src tests
cd desktop/src-tauri
cargo fmt --check
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
```

Run the Chromium interaction checks after changes to focus, pointer behavior, or animation. For Linux integration changes, also launch the real Tauri app on the relevant compositor. Include the benchmark command and raw results when comparing AI performance. Keep a focused commit history and include regression coverage for behavioral changes.

To refresh the README GIF, install FFmpeg and run `npm run preview:gif` from `desktop/`. To take an updated still screenshot, run `npm run screenshot`. Both commands use Chromium.

## Releasing

Keep the version in `desktop/package.json`, `desktop/package-lock.json`, `desktop/src-tauri/Cargo.toml`, `desktop/src-tauri/Cargo.lock`, and `desktop/src-tauri/tauri.conf.json` aligned. Update `CHANGELOG.md` and add a matching note in `docs/releases/`.

A pushed `vX.Y.Z` tag starts the release workflow. Tags that change only Markdown, or point to the same tree as the preceding version tag, publish release notes while keeping the latest installer release in place. The preceding version tag is selected from the tagged commit's first-parent history.

Other tags, including the first release, run CI on the tagged commit and build Debian, Fedora, AppImage, Windows, and macOS installers. The tag must match the app version for installer builds. The publish job requires all five installers and includes `SHA256SUMS`.

Pull requests and pushes to `master` skip the test jobs for Markdown-only changes. A manual CI run always executes the full suite.
