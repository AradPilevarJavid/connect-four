# tui.py
import os
import time
from core import ConnectFour, Player
from AI import ConnectFourAI

RED = '\033[31m'
CYAN = '\033[36m'
RESET = '\033[0m'

ai = ConnectFourAI()


def clear_screen():
    os.system('cls' if os.name == 'nt' else 'clear')


def colored_symbol(symbol):
    if symbol == 'X':
        return f"{RED}X{RESET}"
    if symbol == 'O':
        return f"{CYAN}O{RESET}"
    return symbol


def display_board(game):
    print()
    for r in range(game.rows):
        row = "│"
        for c in range(game.cols):
            cell = colored_symbol(game.board[r][c])
            row += f" {cell} │"
        print(row)
        if r < game.rows - 1:
            sep = "├" + ("───┼" * (game.cols - 1)) + "───┤"
            print(sep)
    bottom = "└" + ("───┴" * (game.cols - 1)) + "───┘"
    print(bottom)
    print("  " + "   ".join(str(i + 1) for i in range(game.cols)))
    print()


def get_human_move(game, player):
    while True:
        try:
            value = input(
                f"{player.name} ({player.symbol}) - Enter column (1 to {game.cols}) or 's' to save: "
            ).strip().lower()
        except KeyboardInterrupt:
            print("\nCtrl+C detected. You got out of the game.")
            return "interrupt"

        if value == "s":
            return "save"
        if value.isdigit():
            col = int(value) - 1
            if game.is_valid_move(col):
                return col
        print("Invalid input. Try again.")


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
        display_board(game)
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
            display_board(game)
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
            display_board(game)
            colored = colored_symbol(player.symbol)
            print(f"Winner: {player.name} with symbol {colored}")
            break

        if game.is_full():
            clear_screen()
            display_board(game)
            print("The game is a draw.")
            break

        current_player_index = 1 - current_player_index


if __name__ == "__main__":
    play_game()