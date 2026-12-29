# AGENTS.md

Connect Four game in Python with TUI (stdlib) and Pygame GUI.

## Commit
after each task test the project. never delete the tests that don't pass .if all the tests pass make a commit. don't put any sign of yourself or co-author in the commit.

## Run

- Always launch from `src/` (modules import each other as top-level `core`, `AI`, `tui`, `gui`; there is no `__init__.py`):
  - TUI: `cd src && python main.py --mode tui`
  - GUI: `cd src && python main.py --mode gui`
  - Omit `--mode` for an interactive prompt.
- `pygame` is required for GUI mode only, but is **not** listed in `requirements.txt` (which is empty). Install with `pip install pygame` before GUI work.
- Do not use `python -m src.main` from repo root; it fails on relative top-level imports.

## Layout

- `src/core.py` – `Player` dataclass and `ConnectFour` board logic (6x6 default), win check, save/load JSON.
- `src/AI.py` – `ConnectFourAI`: minimax with alpha-beta, default depth 8, uses `copy.deepcopy` per simulated move.
- `src/tui.py` – terminal UI; `play_game()` entrypoint.
- `src/gui.py` – Pygame UI (699 lines); `main()` entrypoint, runs AI in a background thread.
- `src/main.py` – argparser launcher choosing TUI vs GUI.

## Gotchas

- `savegame.json` is read/written relative to the **current working directory**, i.e. `src/savegame.json` when launched from `src/`. Root `savegame.json` and `src/savegame.json` both exist; don't confuse them.
- Board is 6x6, not standard 7x6; columns are 1-indexed in the TUI.
- The game stops as a win as soon as any 4-in-a-row appears; `check_winner` needs the latest move's `(row, col)`.
- README references `Main.py` and `src/Main.py`; the actual file is lowercase `src/main.py`.
- `.gitignore` excludes `savegame.json`, `temp.py`, `venv/`, `__pycache__/`.

## Verification

No tests, linter, formatter, or typechecker are configured. At minimum run `python -c "import core"` /
`python -m py_compile src/*.py` from `src/` after edits, and launch GUI with a dummy video driver if headless:
`SDL_VIDEODRIVER=dummy python main.py --mode gui`.
