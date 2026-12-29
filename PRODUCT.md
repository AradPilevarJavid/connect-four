# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary audience: developers and design-conscious visitors evaluating this repository as a personal learning/showcase project. Secondary users: people who actually play the game — a solo player against the AI or two people sharing a screen for a local hot-seat match.

## Product Purpose

A personal learning and portfolio project built around Connect Four: a classic two-player strategy game where players drop discs into columns and race to line up four. Success means the project reads as a polished, thoughtfully engineered desktop app that demonstrates React/TypeScript, Tauri desktop packaging, game AI, and multiple interface implementations — not a commercial game product.

## Positioning

A single Connect Four implementation spanning three interfaces — a polished Tauri 2 desktop app (React/TypeScript), a standard-library Python terminal UI, and a legacy Pygame GUI — with a shared save schema and a minimax + alpha-beta AI written in both TypeScript and Python. It is a showcase of cross-stack craft rather than a feature-maximized game.

## Operating Context

Used locally, offline, with no accounts or network dependency. Players start from a menu, choose a local two-player match or play against the computer, and can save/resume a game. Evaluators browse the README, screenshots, source layout, and tests. Development workflow lives in `AGENTS.md` and `README.md`: TypeScript checks/tests/build via npm in `desktop/`, Rust shell via Cargo, Python compile checks, and a Playwright screenshot script for `docs/gui.png`.

## Capabilities and Constraints

- Desktop app: Tauri 2 shell with a React 19 + TypeScript + Vite frontend; default 7 columns × 6 rows; click/tap or keyboard play; save/load via Tauri commands to the OS app-data directory (`com.connectfour.desktop`), with a browser localStorage fallback for preview/screenshot runs.
- Python implementations: `src/core.py` (board logic, `Player` dataclass, JSON save/load), `src/AI.py` (minimax, alpha-beta, depth 8), `src/tui.py` (terminal UI, 6×6 board, 1-indexed columns), `src/gui.py` (legacy Pygame UI, known buggy/legacy), `src/main.py` (launcher with `--mode gui|tui|pygame`; must run from `src/`).
- Modes: local two-player ("Two Players") and player vs computer ("Play vs Computer").
- AI: minimax with alpha-beta pruning, depth-8 target; desktop uses iterative deepening with a time budget in a Web Worker; evaluation based on connected windows and center control.
- Time control: each player starts with 100 seconds; running out loses immediately.
- Save schema: JSON with `rows`, `cols`, `board`, `current_player_index`, and `players` (names, symbols, `is_computer`, `time_left`); desktop loads both 7×6 and 6×6 saved boards.
- UI signals already implemented: keyboard controls (arrows, Enter/Space, 1–7, S, Esc), focus rings, reduced-motion support, responsive layout, win highlighting, result overlay, toast messages.
- Scope decision: Tauri desktop is the primary surface; Python TUI and legacy Pygame remain supported secondary/legacy interfaces. Future features should target the desktop app first.
- Roadmap item explicitly planned: Monte Carlo Tree Search (MCTS) AI opponent (currently unchecked).
- Undecided facts: distribution/packaging beyond local Tauri builds, license usage intent beyond the included LICENSE file, and any public release cadence are not recorded.

## Brand Commitments

- Product name: "Connect Four" (desktop bundle/product name; "Connect Four – Desktop & Terminal Edition with AI" in README).
- Existing assets: app icons under `desktop/src-tauri/icons/`, README screenshot `docs/gui.png`, existing menu copy ("Classic strategy, reimagined", "Drop your discs. Shape the board...") and mode labels ("Two Players", "Play vs Computer", "Continue Saved Game").
- Legacy Pygame GUI is intentionally left as a fallback unless a task explicitly targets it.

## Evidence on Hand

- `README.md` — feature list, roadmap, project structure, run instructions, AI details, verification commands.
- `docs/gui.png` — desktop app screenshot.
- `desktop/src/` — React app, styles, engine/AI/worker/save modules, Vitest tests (`engine.test.ts`, `ai.test.ts`).
- `desktop/src-tauri/` — Rust/Tauri shell and save commands.
- `src/` — Python core, AI, TUI, legacy Pygame GUI, launcher.
- `savegame.json` (gitignored) — example/schema-bearing save file at repo root.
- No testimonials, benchmarks, press coverage, or external user research exist; do not fabricate them.

## Product Principles

1. Desktop-first craft: the Tauri app is the flagship surface; visual and interaction work concentrates there.
2. Showcase-quality engineering: typecheck, tests, and builds are part of the deliverable, and the code should demonstrate sound game logic and AI.
3. Offline and local by default: no accounts, no network; a quick match or resume should always work locally.
4. Preserve the multi-interface story: keep Python TUI/Pygame functional and compatible with shared save schemas while treating them as secondary/legacy.
5. Keep the classic game legible: standard Connect Four rules, clear turn/timer/result feedback, and accessible keyboard/focus/reduced-motion support.

## Accessibility & Inclusion

Existing commitments evidenced in README and desktop UI: full keyboard play (arrow keys, Enter/Space, number keys, S, Esc), visible focus rings, reduced-motion support, responsive layout, status/toast messaging with `role="status"`, and modal result overlay. No formal WCAG target or tested assistive-technology support level has been recorded.
