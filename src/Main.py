import json
import os
import time
from dataclasses import dataclass, asdict
from AI import ConnectFourAI

RED = '\033[31m'
CYAN = '\033[36m'
RESET = '\033[0m'

def clear_screen():
    os.system('cls' if os.name == 'nt' else 'clear')


# This decorator automatically generates __init__, __repr__ and __eq__
@dataclass
class Player: # Like a cpp struct
    name: str
    symbol: str
    is_computer: bool = False
    time_left: float = 100.0

class ConnectFour:
    def __init__(self, rows=6, cols=6):
        self.rows = rows
        self.cols = cols
        self.board = [[' ' for _ in range(cols)] for _ in range(rows)]

    def colored_symbol(self, symbol):
        if symbol == 'X':
            return f"{RED}X{RESET}"
        if symbol == 'O':
            return f"{CYAN}O{RESET}"
        return symbol

    def display(self):
        print()
        for r in range(self.rows):
            row = "│"
            for c in range(self.cols):
                cell = self.colored_symbol(self.board[r][c])
                row += f" {cell} │"
            print(row)
            if r < self.rows - 1:
                sep = "├" + ("───┼" * (self.cols - 1)) + "───┤"
                print(sep)
        bottom = "└" + ("───┴" * (self.cols - 1)) + "───┘"
        print(bottom)
        print("  " + "   ".join(str(i + 1) for i in range(self.cols)))
        print()

    def is_valid_move(self, col):
        return 0 <= col < self.cols and self.board[0][col] == ' '

    def make_move(self, col, symbol):
        if not self.is_valid_move(col):
            return False

        for row in range(self.rows - 1, -1, -1):
            if self.board[row][col] == ' ':
                self.board[row][col] = symbol
                return row, col
        return False

    def check_winner(self, row, col, symbol):
        return (
            self.count_direction(row, col, symbol, 0, 1) >= 4 or
            self.count_direction(row, col, symbol, 1, 0) >= 4 or
            self.count_direction(row, col, symbol, 1, 1) >= 4 or
            self.count_direction(row, col, symbol, 1, -1) >= 4
        )

    def count_direction(self, row, col, symbol, dr, dc):
        count = 1

        r, c = row + dr, col + dc
        while self.in_bounds(r, c) and self.board[r][c] == symbol:
            count += 1
            r += dr
            c += dc

        r, c = row - dr, col - dc
        while self.in_bounds(r, c) and self.board[r][c] == symbol:
            count += 1
            r -= dr
            c -= dc

        return count

    def in_bounds(self, row, col):
        return 0 <= row < self.rows and 0 <= col < self.cols

    def is_full(self):
        for col in range(self.cols):
            if self.board[0][col] == ' ':
                return False
        return True

    def get_valid_columns(self):
        return [c for c in range(self.cols) if self.is_valid_move(c)]

    def save(self, filename, current_player_index, players):
        data = {
            "rows": self.rows,
            "cols": self.cols,
            "board": self.board,
            "current_player_index": current_player_index,
            "players": [asdict(p) for p in players]
        }

        with open(filename, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)


#this method does not receive self and does not use the instance, I just put it inside the class for organizational purposes.
    @staticmethod
    def load(filename):
        with open(filename, "r", encoding="utf-8") as f:
            data = json.load(f)

        game = ConnectFour(data["rows"], data["cols"])
        game.board = data["board"]
        players = []

        for p in data["players"]:
            player = Player(
                name=p["name"],
                symbol=p["symbol"],
                is_computer=p["is_computer"],
                time_left=p.get("time_left", 100.0)
            )
            players.append(player)

        return game, data["current_player_index"], players


def get_human_move(game, player):
    while True:
        try:
            value = input(f"{player.name} ({player.symbol}) - Enter column (1 to {game.cols}) or 's' to save: ").strip().lower()
        except KeyboardInterrupt:
            print("\nCtrl+c detected.you got out of the game.")
            return "interrupt"

        if value == "s":
            return "save"

        if value.isdigit():
            col = int(value) - 1
            if game.is_valid_move(col):
                return col

        print("Invalid input. Try again.")


ai = ConnectFourAI()

def get_computer_move(game, symbol):
    return ai.find_best_move(game, symbol)


def play_game():
    clear_screen()
    print("┌───────────────────────────────────────────────────────┐")
    print("│                       Connect Four                    │")
    print("├───────────────────────────────────────────────────────┤")
    print("│                    1) Two Players                     │")
    print("│                 2) Play with Computer                 │")
    print("│                 3) Continue Saved Game                │")
    print("└───────────────────────────────────────────────────────┘")

    choice = input("Choose an option: ").strip()

    if choice == "3" and os.path.exists("savegame.json"):
        game, current_player_index, players = ConnectFour.load("savegame.json")
        print("Saved game loaded.")
        time.sleep(2)
    else:
        game = ConnectFour(6, 6)

        if choice == "2":
            name = input("Your name: ").strip() or "Player"
            players = [
                Player(name, "X", False),
                Player("Computer", "O", True)
            ]
        else:
            name1 = input("First player name: ").strip() or "Player 1"
            name2 = input("Second player name: ").strip() or "Player 2"
            players = [
                Player(name1, "X", False),
                Player(name2, "O", False)
            ]

        current_player_index = 0

    while True:
        clear_screen()
        game.display()
        for p in players:
            minutes = int(p.time_left // 60)
            seconds = int(p.time_left % 60)
            print(f"{p.name} ({p.symbol}) Time Left: {minutes:02d}:{seconds:02d}")
        print()


        player = players[current_player_index]

        turn_start = time.time()

        if player.is_computer:
            print("Computer is thinking...")
            col = get_computer_move(game, player.symbol)
            print(f"{player.name} selected column {col + 1}")
        else:
            result = get_human_move(game, player)
            if result == "interrupt":
                print("Do you want to save before quitting? (y/n)")
                try:
                    choice = input("> ").strip().lower()
                except KeyboardInterrupt:
                    choice = "n"

                if choice == "y":
                    game.save("savegame.json", current_player_index, players)
                    print("Game saved.")

                print("Goodbye!")
                return

            if result == "save":
                game.save("savegame.json", current_player_index, players)
                print("Game saved.")
                return

            col = result
        turn_end = time.time()
        elapsed = turn_end - turn_start
        player.time_left -= elapsed

        if player.time_left <= 0:
            clear_screen()
            game.display()
            print(f"{player.name} ran out of time!")
            print(f"Winner: {players[1 - current_player_index].name}")
            break

        move = game.make_move(col, player.symbol)

        if not move:
            print("Invalid move.")
            time.sleep(1)
            continue

        row, col = move

        if game.check_winner(row, col, player.symbol):
            clear_screen()
            game.display()
            colored = game.colored_symbol(player.symbol)
            print(f"Winner: {player.name} with symbol {colored}")
            break

        if game.is_full():
            clear_screen()
            game.display()
            print("The game is a draw.")
            break

        current_player_index = 1 - current_player_index


if __name__ == "__main__":
    play_game()
