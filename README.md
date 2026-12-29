# Connect Four – Desktop & Terminal Edition with AI

![Connect Four desktop GUI](docs/gui.png)

A classic Connect Four game with an elegant Tauri desktop interface, a terminal UI, and a legacy Pygame GUI. Play locally with a friend or take on the Minimax AI opponent with alpha-beta pruning. Games can be saved, resumed, and played under a 100-second-per-player clock.

---

## Features

- **Three interfaces**
  - Tauri 2 desktop app built with React, TypeScript, and Vite
  - Standard-library terminal UI
  - Legacy Pygame GUI
- **Elegant desktop experience**
  - Dark glass panels, ambient lighting, glossy coral/teal discs, and smooth drop animations
  - Turn cards with live timers, detailed board states, win highlighting, and result overlay
  - Keyboard support, focus rings, reduced-motion support, and responsive layout
  - AI search runs in a Web Worker so the interface stays responsive
- **Smart AI opponent**
  - Minimax with alpha-beta pruning
  - Iterative deepening with a depth-8 target and time budget in the desktop app
  - Position evaluation based on connected windows and center control
- **Save & load**
  - Desktop app stores `savegame.json` in the OS app-data directory using the shared JSON schema
  - Terminal and legacy Pygame interfaces keep using `savegame.json` in the current working directory
  - Desktop can load saved 6×6 boards as well as standard 7×6 boards
- **Time control**
  - Each player starts with 100 seconds
  - Running out of time loses immediately
- **Cross-platform** – desktop app targets Windows, Linux, and macOS via Tauri

---

## Roadmap

- [x] Player vs. Player mode
- [x] Player vs. Minimax AI (Alpha-Beta pruning)
- [x] Save / load game state
- [x] Time control
- [ ] **Monte Carlo Tree Search (MCTS) AI opponent** – a new, self-learning AI using random playouts.

## Project Structure

```
├── desktop/                  # Tauri desktop app
│   ├── src/                  # React + TypeScript UI
│   │   ├── components/       # Board, player cards, menu, result modal
│   │   └── game/             # Engine, AI, Web Worker, save bridge, tests
│   ├── src-tauri/            # Rust/Tauri shell, icons, Linux desktop integration
│   ├── public/favicon.svg    # In-app/browser logo matching the app icon
│   ├── scripts/screenshot.mjs
│   ├── package.json
│   └── vite.config.ts
├── docs/gui.png              # README screenshot
├── src/                      # Python implementations
│   ├── core.py               # Board logic, Player dataclass, save/load
│   ├── AI.py                 # Python minimax AI
│   ├── tui.py                # Terminal interface
│   ├── gui.py                # Legacy Pygame interface
│   └── main.py               # Unified launcher
├── Makefile                  # One-command setup, run, test, and build targets
├── LICENSE
└── requirements.txt          # Python dependencies (Pygame for the legacy GUI)
```

---

## Getting Started

### One-command setup (Make)

From the repository root, install dependencies and launch the desktop app:

```bash
make
```

`make` creates a local Python virtual environment (`venv/`), installs Python, npm, and Rust dependencies using the configured mirrors with fallbacks, and starts the default `gui` mode. Other useful targets:

```bash
make tui             # launch the terminal UI
make pygame          # launch the legacy Pygame GUI
make run MODE=tui    # launch any mode
make test            # run TypeScript, Rust, and Python checks
make build           # build a release desktop app
make clean           # remove venv and frontend build output
```

Prerequisites for the desktop GUI:

- Python 3 with `venv` and `pip`
- Node.js 20+ and npm
- Rust toolchain (`rustup`, `cargo`)
- Tauri system dependencies for your OS (on Linux: WebKitGTK 4.1, GTK 3, and related build packages)

Rust uses the default Cargo configuration first and only passes per-command `--config` mirror fallbacks if needed, without modifying `~/.cargo/config.toml`.

### Desktop GUI (Tauri) – manual

Run the desktop app directly:

```bash
cd desktop
npm install
npm run tauri dev
```

Build a release desktop app:

```bash
cd desktop
npm run tauri build
```

Regenerate the desktop app icons (PNG, ICO, ICNS) from the source logo:

```bash
cd desktop
npm run icons          # reads src-tauri/app-icon.svg
```

### Desktop icon and Linux integration

- The icon set is generated from `desktop/src-tauri/app-icon.svg`, which mirrors the in-app 2×2 glossy disc brand mark and `desktop/public/favicon.svg`.
- On Linux the window uses the Wayland app ID `com.connectfour.desktop`. The packaged `.deb` installs `com.connectfour.desktop.desktop` with `Icon=connect-four-desktop` and hicolor icons, so compositors such as Hyprland, KDE, and GNOME can match the window to its launcher icon.
- Development and unpackaged builds install the same desktop entry and icons into the user XDG data directory (`~/.local/share/applications` and `~/.local/share/icons/hicolor`) on startup when no packaged entry exists.

You can also launch the desktop app from the Python launcher (used by `make` and `make gui`):

```bash
cd src
python main.py --mode gui
```

The launcher behaves as follows:

- If a production release binary exists under `desktop/src-tauri/target/release/` (including a macOS app bundle), it launches that standalone binary directly.
- Cached debug binaries under `target/debug/` are **not** launched directly because they expect the Vite dev server at `http://127.0.0.1:1420`.
- If no production binary exists, it runs `npm run tauri dev` from `desktop/`, which starts both Vite and the Tauri app.
- `CONNECT_FOUR_TAURI_BIN=/path/to/executable` overrides detection and launches that file directly. It must point to a standalone production build (a release binary or bundled app executable with embedded frontend assets), not a debug/dev binary that needs Vite running separately.

### Terminal UI

The TUI uses only the Python standard library:

```bash
cd src
python main.py --mode tui
```

### Legacy Pygame GUI

Pygame is listed in `requirements.txt`. Use `make pygame`, or install manually:

```bash
python3 -m venv venv
venv/bin/pip install -r requirements.txt
cd src
../venv/bin/python main.py --mode pygame
```

Omit `--mode` to get an interactive menu with all three interfaces.

---

## How to Play

- **Desktop board:** standard **7 columns × 6 rows** by default. Saved games with other dimensions, such as the Python TUI's 6×6 board, still load and render correctly.
- **Python TUI / core:** 6 rows × 6 columns; columns are 1-indexed in the terminal.
- Click or tap a column to drop a disc, or use the keyboard:
  - `←` / `→` choose a column
  - `Enter` or `Space` drop the disc
  - `1`–`7` quick-drop in that column
  - `S` save the game
  - `Esc` save and return to the menu
- The first player to connect four discs horizontally, vertically, or diagonally wins.
- If the board fills without a winner, the game is a draw.

---

## Saving & Loading

- **Desktop app:** saves to the OS app-data directory under `com.connectfour.desktop`, for example:
  - Linux: `~/.local/share/com.connectfour.desktop/savegame.json`
  - macOS: `~/Library/Application Support/com.connectfour.desktop/savegame.json`
  - Windows: `%APPDATA%\com.connectfour.desktop\savegame.json`
- **Python TUI / legacy Pygame:** saves to `savegame.json` in the current working directory (usually `src/savegame.json` when launched from `src/`).
- The JSON schema is shared: board dimensions, cells, player names/symbols, remaining time, and current turn index.

---

## AI Details

The AI lives in both `src/AI.py` and `desktop/src/game/ai.ts`, using the same evaluation ideas:

- Minimax with alpha-beta pruning
- Target depth 8; the desktop engine uses iterative deepening with a time budget so the UI stays responsive
- Evaluation windows:
  - 4 in a row → +100,000
  - 3 own discs + empty → +100
  - 2 own discs + 2 empty → +10
  - 3 opponent discs + empty → -120
  - Center-column preference

---

## Development & Verification

```bash
cd desktop
npm run typecheck
npm run test          # Vitest engine + AI tests
npm run build
npm run tauri build   # optional full desktop bundle

cd ../src
python -m py_compile *.py
```

Regenerate the README screenshot (uses Playwright + system Chromium; override with `CHROMIUM_PATH` if needed):

```bash
cd desktop
npm run screenshot    # writes ../docs/gui.png
```

---

## License

This project is licensed under the terms of the [LICENSE](LICENSE) file included in the repository.

---

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.
