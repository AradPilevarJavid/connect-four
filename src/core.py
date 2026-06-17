# core.py
import json
from dataclasses import dataclass, asdict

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