import math
import copy
import random

class ConnectFourAI:

    def opponent(self, symbol):
        return 'X' if symbol == 'O' else 'O'

    def valid_moves(self, game):
        # return [c for c in range(game.cols) if game.is_valid_move(c)]
        moves = []
        for c in range(game.cols):
            if game.is_valid_move(c):
                moves.append(c)
        return moves

    def simulate_move(self, game, col, symbol):
        temp = copy.deepcopy(game) # We use deepcopy to create a fully independent copy
        row_col = temp.make_move(col, symbol)
        return temp, row_col

    def is_terminal(self, game):
        if game.is_full():
            return True
        return False

    def score_position(self, board, symbol):
        opp = self.opponent(symbol)
        score = 0

        rows = len(board)
        cols = len(board[0])

        center_col = cols // 2
        center_array = [board[r][center_col] for r in range(rows)]
        score += center_array.count(symbol) * 6

        for r in range(rows):
            for c in range(cols-3):
                window = [board[r][c+i] for i in range(4)]
                score += self.evaluate_window(window, symbol, opp)

        for c in range(cols):
            for r in range(rows-3):
                window = [board[r+i][c] for i in range(4)]
                score += self.evaluate_window(window, symbol, opp)

        for r in range(rows-3):
            for c in range(cols-3):
                window = [board[r+i][c+i] for i in range(4)]
                score += self.evaluate_window(window, symbol, opp)

        for r in range(3, rows):
            for c in range(cols-3):
                window = [board[r-i][c+i] for i in range(4)]
                score += self.evaluate_window(window, symbol, opp)

        return score

    def evaluate_window(self, window, symbol, opp):
        score = 0

        if window.count(symbol) == 4:
            score += 100000
        elif window.count(symbol) == 3 and window.count(' ') == 1:
            score += 100
        elif window.count(symbol) == 2 and window.count(' ') == 2:
            score += 10

        if window.count(opp) == 3 and window.count(' ') == 1:
            score -= 120

        return score

    def minimax(self, game, depth, alpha, beta, maximizing, ai_symbol):

        valid_cols = self.valid_moves(game)
        opp = self.opponent(ai_symbol)

        if depth == 0 or self.is_terminal(game):
            return None, self.score_position(game.board, ai_symbol)

        if maximizing:
            value = -math.inf
            best_col = random.choice(valid_cols)

            for col in valid_cols:
                temp, move = self.simulate_move(game, col, ai_symbol)

                if move and temp.check_winner(move[0], move[1], ai_symbol):
                    return col, 1000000

                new_score = self.minimax(temp, depth-1, alpha, beta, False, ai_symbol)[1]

                if new_score > value:
                    value = new_score
                    best_col = col

                alpha = max(alpha, value)
                if alpha >= beta:
                    break

            return best_col, value

        else:
            value = math.inf
            best_col = random.choice(valid_cols)

            for col in valid_cols:
                temp, move = self.simulate_move(game, col, opp)

                if move and temp.check_winner(move[0], move[1], opp):
                    return col, -1000000

                new_score = self.minimax(temp, depth-1, alpha, beta, True, ai_symbol)[1]

                if new_score < value:
                    value = new_score
                    best_col = col

                beta = min(beta, value)
                if alpha >= beta:
                    break

            return best_col, value


    def find_best_move(self, game, symbol):
        # decrease the depth if you want to run the game faster
        col, _ = self.minimax(game, 8, -math.inf, math.inf, True, symbol) 
        return col
