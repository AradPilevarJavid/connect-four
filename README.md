# Connect Four – Terminal Edition with AI

A classic Connect Four game for the terminal, featuring a **player vs. player** mode and a **player vs. computer** mode. The computer opponent is powered by a **Minimax algorithm with Alpha‑Beta pruning**, making it a challenging adversary.  
Games can be saved and resumed, and each player has a limited thinking time for added excitement.

---

## 🎮 Features

- **Two game modes**  
  - Two-player hot‑seat mode  
  - Play against the computer (AI)
- **Smart AI opponent**  
  - Minimax algorithm with Alpha‑Beta pruning  
  - Depth‑limited search (adjustable)  
  - Position evaluation based on connected patterns
- **Save & load**  
  - Save your game at any point to `savegame.json`  
  - Resume later from the exact state
- **Time limit**  
  - Each player starts with 100 seconds  
  - Running out of time means instant loss
- **Colorful terminal display**  
  - Red X’s and cyan O’s for better readability
- **Cross‑platform** – works on Windows, Linux and macOS

---

## 🚧 Roadmap
- [x] Player vs. Player mode
- [x] Player vs. Minimax AI (Alpha‑Beta pruning)
- [x] Save / load game state
- [x] Time control
- [ ] **Monte Carlo Tree Search (MCTS) AI opponent** – a new, self‑learning AI using random playouts, offering a different playstyle.

## 📁 Project Structure

```
├── src
│   ├── AI.py       # AI logic (ConnectFourAI class)
│   └── Main.py     # Game loop, UI, and saving/loading
├── LICENSE         # Project license
└── requirements.txt # Python dependencies (none required)
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.6 or higher (no external libraries needed)

### Run the game

1. **Clone the repository**  
   ```bash
   git clone https://github.com/AradPilevarJavid/connect-four
   cd connect-four
   ```

2. **Start the game**  
   Because the AI module is imported directly from the `src` folder, run the game from inside that directory:
   ```bash
   cd src
   python Main.py
   ```
   (Alternatively, you can run `python -m src.Main` from the project root if you add an empty `__init__.py` to `src`.)

3. **Choose a mode**  
   - `1` for Two Players  
   - `2` for Player vs Computer  
   - `3` to continue a saved game (if a `savegame.json` exists)

---

## 🕹️ How to Play

- The board is **6 rows × 6 columns**.  
- Columns are numbered **1 to 6** on the screen.  
- On your turn, enter the column number where you want to drop your piece.  
- The first player to connect **four pieces** in a row (horizontally, vertically, or diagonally) wins.  
- If the board fills up without a winner, the game is a draw.

**During a human turn** you can type:
- `s` – save the game and quit  
- `Ctrl+C` – interrupt the game; you’ll be asked if you want to save before leaving

---

## 💾 Saving & Loading

- The game state is stored in `savegame.json` in the project root (where you ran `Main.py`).  
- You can quit and resume later by choosing option `3` in the main menu.  
- The save includes the board, player names, symbols, remaining time, and whose turn it is.

---

## 🧠 AI Details

The computer opponent is implemented in `src/AI.py`. It uses:

- **Minimax** with **Alpha‑Beta pruning** to search the game tree.  
- A **depth limit** of **8** (adjustable – see below).  
- An **evaluation function** that scores windows of 4 cells:
  - 4 in a row → +100,000  
  - 3 of your symbol + empty → +100  
  - 2 of your symbol + empty → +10  
  - 3 opponent symbols + empty → **–120** (defensive weight)  
  - Centre column preference (multiplies by 6)

### Changing the AI difficulty

You can make the AI stronger or weaker by editing the search depth inside `src/AI.py`:

```python
def find_best_move(self, game, symbol):
    # decrease the depth if you want to run the game faster
    col, _ = self.minimax(game, 8, -math.inf, math.inf, True, symbol)
    return col
```

- **Lower depth** (e.g. 4‑6) → faster, weaker AI  
- **Higher depth** (e.g. 10‑12) → slower, stronger AI (may think longer)

---

## ⏱️ Time Control

Each player starts with **100 seconds** (configurable in the `Player` dataclass inside `Main.py`).  
The clock runs only during a player’s turn. If a player’s time reaches 0, they lose immediately.

---

## 📄 License

This project is licensed under the terms of the [LICENSE](LICENSE) file included in the repository.

---

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.

---

Enjoy the game! 🎉
