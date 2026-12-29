#!/usr/bin/env python3
"""Connect Four – unified launcher for desktop, terminal, and legacy Pygame UIs."""

import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path

from core import ConnectFour, Player  # ensure core.py is in the same directory

DESKTOP_DIR = Path(__file__).resolve().parent.parent / "desktop"


def run_tui():
    """Launch the text-based interface."""
    import tui
    tui.play_game()


def run_pygame():
    """Launch the legacy Pygame interface."""
    try:
        import gui
    except ImportError as exc:
        print("Error: Could not import gui module.")
        print("Make sure gui.py exists and all GUI dependencies are installed.")
        sys.exit(1)

    if hasattr(gui, 'main'):
        gui.main()
    elif hasattr(gui, 'play_game'):
        gui.play_game()
    else:
        print("Error: gui.py must define a main() or play_game() function.")
        sys.exit(1)


def find_tauri_binary():
    """Return a standalone production Tauri binary if one exists.

    Debug builds are intentionally excluded: they expect the Vite dev server
    at http://127.0.0.1:1420 and must be launched through ``tauri dev``.
    """
    override = os.environ.get("CONNECT_FOUR_TAURI_BIN")
    if override:
        path = Path(override).expanduser()
        if path.is_file():
            return path
        print(
            f"Warning: CONNECT_FOUR_TAURI_BIN does not point to a file: {path}",
            file=sys.stderr,
        )

    exe = "connect-four-desktop.exe" if os.name == "nt" else "connect-four-desktop"
    release = DESKTOP_DIR / "src-tauri" / "target" / "release"
    candidates = [
        release / exe,
        release / "Connect Four",
        release / "connect-four-desktop.app" / "Contents" / "MacOS" / "connect-four-desktop",
        release / "bundle" / "macos" / "Connect Four.app" / "Contents" / "MacOS" / "Connect Four",
        release / "bundle" / "macos" / "Connect Four.app" / "Contents" / "MacOS" / "connect-four-desktop",
    ]
    for candidate in candidates:
        if candidate.is_file():
            return candidate
    return None


def run_gui():
    """Launch the Tauri desktop GUI or its development runner."""
    binary = find_tauri_binary()
    if binary:
        print(f"Launching standalone Tauri binary: {binary}")
        try:
            returncode = subprocess.call([str(binary)])
        except OSError as exc:
            print(f"Error: could not launch {binary}: {exc}", file=sys.stderr)
            sys.exit(1)
        except KeyboardInterrupt:
            sys.exit(130)
        if returncode != 0:
            print(f"Error: {binary} exited with code {returncode}.", file=sys.stderr)
        raise SystemExit(returncode)

    if not DESKTOP_DIR.is_dir():
        print(f"Error: desktop app directory not found at {DESKTOP_DIR}", file=sys.stderr)
        sys.exit(1)

    if not (DESKTOP_DIR / "node_modules").is_dir():
        print("The desktop GUI dependencies are not installed yet.", file=sys.stderr)
        print("Run one of:", file=sys.stderr)
        print("  make install", file=sys.stderr)
        print(f"  cd {DESKTOP_DIR} && npm install", file=sys.stderr)
        print("Then launch again with: make gui (or python main.py --mode gui)", file=sys.stderr)
        sys.exit(1)

    npm = shutil.which("npm")
    if npm is None:
        print("Error: npm was not found. Install Node.js to run the Tauri desktop GUI.", file=sys.stderr)
        sys.exit(1)

    print("No standalone production Tauri binary found; starting Vite and Tauri with npm run tauri dev...")
    try:
        returncode = subprocess.call([npm, "run", "tauri", "dev"], cwd=str(DESKTOP_DIR))
    except KeyboardInterrupt:
        sys.exit(130)
    except OSError as exc:
        print(f"Error: could not run npm: {exc}", file=sys.stderr)
        sys.exit(1)
    if returncode != 0:
        print(f"Error: npm run tauri dev exited with code {returncode}.", file=sys.stderr)
    raise SystemExit(returncode)


def interactive_choice():
    """Prompt the user to select a mode if no arguments are given."""
    print("Connect Four Launcher")
    print("1. Desktop GUI (Tauri)")
    print("2. Text-based (TUI)")
    print("3. Legacy Pygame GUI")
    while True:
        try:
            choice = input("Enter choice (1/2/3): ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            sys.exit(0)

        if choice == '1':
            return 'gui'
        if choice == '2':
            return 'tui'
        if choice == '3':
            return 'pygame'
        print("Invalid choice. Please enter 1, 2, or 3.")


def main():
    parser = argparse.ArgumentParser(
        description="Connect Four – Desktop (Tauri), TUI, or legacy Pygame mode"
    )
    parser.add_argument(
        '--mode', '-m',
        choices=['gui', 'tui', 'pygame'],
        help="Select interface: gui (Tauri desktop), tui, or legacy pygame. "
             "If omitted, you'll be prompted."
    )
    args = parser.parse_args()

    mode = args.mode
    if mode is None:
        mode = interactive_choice()

    if mode == 'gui':
        run_gui()
    elif mode == 'pygame':
        run_pygame()
    else:
        run_tui()


if __name__ == "__main__":
    main()
