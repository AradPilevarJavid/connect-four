# Connect Four

Play a local match, challenge a Minimax or Monte Carlo Tree Search opponent, or watch two computer players compete. The desktop app includes saved matches, a clock for each player, and keyboard and pointer controls. A Python terminal UI and the legacy Pygame interface are also available.

![Gameplay preview showing Player 1 connect four vertically](docs/gameplay.gif)

[Download installers](https://github.com/AradPilevarJavid/connect-four/releases) · [Build from source](docs/installation.md) · [AI benchmarks](docs/benchmarks.md) · [Contribute](CONTRIBUTING.md)

## Install

Choose an installer and its `SHA256SUMS` file from the [Releases page](https://github.com/AradPilevarJavid/connect-four/releases).

| Platform | Installer |
| --- | --- |
| Linux x86-64 | `.deb` for Debian and Ubuntu, `.rpm` for Fedora, or `.AppImage` for Arch and other distributions |
| Windows x86-64 | `-setup.exe` |
| macOS Intel and Apple Silicon | Universal `.dmg` |

The release pipeline targets these platforms. See the [installation guide](docs/installation.md) for checksum verification, signing status, dependencies, and local verification coverage.

## Play

The desktop board has seven columns and six rows. Each player starts with 100 seconds. Connect four horizontally, vertically, or diagonally to win. A full board without a winner is a draw. A player loses when their clock expires.

| Input | Action |
| --- | --- |
| Click or tap a column | Drop a disc |
| Left or Right | Select a column |
| Enter or Space | Drop in the selected column |
| 1–7 | Drop directly into that column |
| S | Save |
| Escape | Save an unfinished match and return to the menu |

Tab moves focus between controls. On the board, Enter or Space drops a disc. On an action button, it activates that button.

**AI settings** lets you choose an algorithm and difficulty for each computer. **Play vs Computer** uses Computer 2. **AI vs AI** uses both settings independently. **Continue Saved Game** restores the board, clocks, and AI settings.

## Architecture

| Location | Responsibility |
| --- | --- |
| `desktop/src/components/` | React match controls, board, player cards, and result dialog |
| `desktop/src/game/` | TypeScript rules, Minimax, MCTS, search worker, and save validation |
| `desktop/src-tauri/` | Rust desktop host, save commands, distribution configuration, and Linux icon integration |
| `src/` | Python rules, terminal and legacy Pygame interfaces, and unified launcher |

The desktop app runs search in a Web Worker. Tauri stores saves in the OS application-data folder under `com.connectfour.desktop`. The Vite preview uses browser storage. The Python interfaces use `savegame.json` in their working directory and retain their original Minimax engine and 6×6 default board.

## AI at a glance

Minimax uses iterative deepening, alpha-beta pruning, a center preference, and a heuristic that scores four-cell windows. MCTS builds a tree by balancing exploration with observed rewards, simulating seeded playouts, and propagating the outcomes. In the recorded 24-game matchups, Minimax won 12 games at fixed work and MCTS won 12 games with a 15 ms budget. Each matchup had two draws.

The [benchmark report](docs/benchmarks.md) includes win rates, latency, explored positions, process memory, and the command to reproduce the experiment.

## License

[MIT](LICENSE). See the [release audit](docs/release-audit.md) for dependency licenses and verification details.
