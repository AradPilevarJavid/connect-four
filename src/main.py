#!/usr/bin/env python3
"""Connect Four – unified launcher for text-based and graphical interfaces."""

import argparse
import sys

from core import ConnectFour, Player  # ensure core.py is in the same directory


def run_tui():
    """Launch the text-based interface."""
    import tui
    tui.play_game()


def run_gui():
    """Launch the graphical interface (requires gui.py)."""
    try:
        import gui
    except ImportError as exc:
        print("Error: Could not import gui module.")
        print("Make sure gui.py exists and all GUI dependencies are installed.")
        sys.exit(1)

    # Assumes gui.py exposes a main() or play_game() function.
    if hasattr(gui, 'main'):
        gui.main()
    elif hasattr(gui, 'play_game'):
        gui.play_game()
    else:
        print("Error: gui.py must define a main() or play_game() function.")
        sys.exit(1)


def interactive_choice():
    """Prompt the user to select a mode if no arguments are given."""
    print("Connect Four Launcher")
    print("1. Text-based (TUI)")
    print("2. Graphical (GUI)")
    while True:
        try:
            choice = input("Enter choice (1/2): ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            sys.exit(0)

        if choice == '1':
            return 'tui'
        if choice == '2':
            return 'gui'
        print("Invalid choice. Please enter 1 or 2.")


def main():
    parser = argparse.ArgumentParser(
        description="Connect Four – Text or GUI mode"
    )
    parser.add_argument(
        '--mode', '-m',
        choices=['tui', 'gui'],
        help="Select interface (tui or gui). If omitted, you'll be prompted."
    )
    args = parser.parse_args()

    mode = args.mode
    if mode is None:
        mode = interactive_choice()

    if mode == 'gui':
        run_gui()
    else:
        run_tui()


if __name__ == "__main__":
    main()