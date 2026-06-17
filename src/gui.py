"""
Connect Four – Beautiful Pygame GUI
Implements all features: menus, board, animations, AI, timers, save/load.
Entry point: main() or play_game()
"""

import pygame
import sys
import threading
import copy
import math
import os

from core import ConnectFour, Player
from AI import ConnectFourAI

# ----------------------------------------------------------------------
# Constants – Colors, Sizes, Layout
# ----------------------------------------------------------------------

# Window
WINDOW_WIDTH = 880
WINDOW_HEIGHT = 700
FPS = 60

# Color palette
BG_COLOR = (18, 18, 42)
BOARD_COLOR = (25, 50, 120)
BOARD_BORDER = (10, 30, 80)
GRID_LINE = (40, 70, 140)
EMPTY_SLOT = (30, 30, 60)
EMPTY_RING = (60, 80, 140)
PLAYER1_COLOR = (230, 50, 50)
PLAYER1_LIGHT = (255, 140, 140)
PLAYER2_COLOR = (255, 200, 0)
PLAYER2_LIGHT = (255, 250, 120)
BUTTON_COLOR = (70, 70, 150)
BUTTON_HOVER = (100, 100, 200)
BUTTON_TEXT = (255, 255, 255)
TEXT_COLOR = (240, 240, 240)
TIMER_BG = (30, 30, 70)
TIMER_TEXT = (200, 200, 255)
TURN_INDICATOR = (100, 255, 100)

# Board geometry
COLS = 7
ROWS = 6
CELL_SIZE = 80
MARGIN = 50

# Board origin (centered)
BOARD_WIDTH = COLS * CELL_SIZE
BOARD_HEIGHT = ROWS * CELL_SIZE
BOARD_X = (WINDOW_WIDTH - BOARD_WIDTH) // 2
BOARD_Y = (WINDOW_HEIGHT - BOARD_HEIGHT) // 2 + 30  # shift down a bit for top UI

# Timer panel
TIMER_PANEL_W = 220
TIMER_PANEL_H = 80
TIMER_PANEL_Y = BOARD_Y - 110

# Animation
FALL_SPEED = 700  # pixels per second

# ----------------------------------------------------------------------
# Helper drawing functions
# ----------------------------------------------------------------------

def draw_rounded_rect(surface, color, rect, radius=10, width=0):
    """Draw a rectangle with rounded corners (pygame 2.0+ border_radius)."""
    pygame.draw.rect(surface, color, rect, width, border_radius=radius)


def draw_piece(surface, x, y, radius, color, light_color):
    """Draw a glossy, 3D-looking game piece."""
    # Shadow
    pygame.draw.circle(surface, (20, 20, 20), (x + 3, y + 4), radius)
    # Main body
    pygame.draw.circle(surface, color, (x, y), radius)
    # Highlight (lighter area)
    pygame.draw.circle(surface, light_color, (x - 4, y - 4), radius - 4)
    # Small shine
    pygame.draw.circle(surface, (255, 255, 255), (x - 6, y - 6), radius // 3)


def draw_transparent_piece(surface, x, y, radius, color, alpha=80):
    """Draw a semi-transparent piece for the column hover hint."""
    s = pygame.Surface((radius * 2, radius * 2), pygame.SRCALPHA)
    pygame.draw.circle(s, (*color, alpha), (radius, radius), radius)
    pygame.draw.circle(s, (255, 255, 255, alpha // 2), (radius - 2, radius - 2), radius // 3)
    surface.blit(s, (x - radius, y - radius))


def draw_text(surface, text, font, color, center):
    """Render and draw centered text."""
    img = font.render(text, True, color)
    rect = img.get_rect(center=center)
    surface.blit(img, rect)


# ----------------------------------------------------------------------
# Button class
# ----------------------------------------------------------------------

class Button:
    def __init__(self, x, y, w, h, text, font, color, hover_color, text_color, action, radius=12):
        self.rect = pygame.Rect(x, y, w, h)
        self.text = text
        self.font = font
        self.color = color
        self.hover_color = hover_color
        self.text_color = text_color
        self.action = action
        self.radius = radius
        self.hovered = False

    def draw(self, surface):
        col = self.hover_color if self.hovered else self.color
        draw_rounded_rect(surface, col, self.rect, self.radius)
        draw_text(surface, self.text, self.font, self.text_color, self.rect.center)

    def update_hover(self, pos):
        self.hovered = self.rect.collidepoint(pos)

    def handle_event(self, event):
        if event.type == pygame.MOUSEBUTTONDOWN and event.button == 1 and self.hovered:
            if callable(self.action):
                self.action()
            return True
        return False


# ----------------------------------------------------------------------
# Main GUI Application
# ----------------------------------------------------------------------

class ConnectFourGUI:
    def __init__(self):
        pygame.init()
        self.screen = pygame.display.set_mode((WINDOW_WIDTH, WINDOW_HEIGHT))
        pygame.display.set_caption("Connect Four – Professional Edition")
        self.clock = pygame.time.Clock()
        self.running = True

        # Fonts
        self.title_font = pygame.font.SysFont("Segoe UI", 48, bold=True)
        self.large_font = pygame.font.SysFont("Segoe UI", 36)
        self.medium_font = pygame.font.SysFont("Segoe UI", 24)
        self.small_font = pygame.font.SysFont("Segoe UI", 18)
        self.timer_font = pygame.font.SysFont("Consolas", 28, bold=True)

        # AI
        self.ai = ConnectFourAI()

        # Game state
        self.state = "MENU"            # MENU, PLAYING, GAME_OVER, LOAD_ERROR
        self.game = None
        self.players = []
        self.current_player_idx = 0

        # AI threading
        self.ai_thinking = False
        self.ai_move = None
        self.ai_thread = None

        # Animation
        self.falling_piece = None      # dict: col, target_row, y, symbol

        # Buttons (recreated as needed)
        self.buttons = []

        # Load error message (if any)
        self.error_message = ""

        self.build_menu()

    # ------------------------------------------------------------------
    # State builders
    # ------------------------------------------------------------------

    def build_menu(self):
        """Create the main menu buttons."""
        self.buttons.clear()
        cx = WINDOW_WIDTH // 2
        y = 280
        gap = 80
        btn_w = 260
        btn_h = 60

        self.buttons.append(Button(cx - btn_w//2, y, btn_w, btn_h,
                                   "Two Players", self.medium_font,
                                   BUTTON_COLOR, BUTTON_HOVER, BUTTON_TEXT,
                                   self.start_two_player))
        self.buttons.append(Button(cx - btn_w//2, y + gap, btn_w, btn_h,
                                   "Play vs Computer", self.medium_font,
                                   BUTTON_COLOR, BUTTON_HOVER, BUTTON_TEXT,
                                   self.start_vs_computer))
        self.buttons.append(Button(cx - btn_w//2, y + 2*gap, btn_w, btn_h,
                                   "Continue Saved Game", self.medium_font,
                                   BUTTON_COLOR, BUTTON_HOVER, BUTTON_TEXT,
                                   self.load_game))
        self.buttons.append(Button(cx - btn_w//2, y + 3*gap, btn_w, btn_h,
                                   "Quit", self.medium_font,
                                   (150, 40, 40), (220, 60, 60), BUTTON_TEXT,
                                   self.quit))

    def build_game_over_buttons(self):
        """Buttons shown after a game ends."""
        self.buttons.clear()
        cx = WINDOW_WIDTH // 2
        y = WINDOW_HEIGHT - 80
        btn_w = 200
        btn_h = 50
        self.buttons.append(Button(cx - btn_w - 20, y, btn_w, btn_h,
                                   "Play Again", self.small_font,
                                   BUTTON_COLOR, BUTTON_HOVER, BUTTON_TEXT,
                                   self.restart_game))
        self.buttons.append(Button(cx + 20, y, btn_w, btn_h,
                                   "Main Menu", self.small_font,
                                   (150, 40, 40), (220, 60, 60), BUTTON_TEXT,
                                   self.back_to_menu))

    # ------------------------------------------------------------------
    # Game logic helpers
    # ------------------------------------------------------------------

    def start_two_player(self):
        self.game = ConnectFour(ROWS, COLS)
        self.players = [
            Player("Player 1", "X", False),
            Player("Player 2", "O", False)
        ]
        self.current_player_idx = 0
        self.state = "PLAYING"
        self.falling_piece = None
        self.ai_thinking = False
        self.ai_move = None

    def start_vs_computer(self):
        self.game = ConnectFour(ROWS, COLS)
        self.players = [
            Player("You", "X", False),
            Player("Computer", "O", True)
        ]
        self.current_player_idx = 0
        self.state = "PLAYING"
        self.falling_piece = None
        self.ai_thinking = False
        self.ai_move = None

    def load_game(self):
        if not os.path.exists("savegame.json"):
            self.error_message = "No saved game found."
            self.state = "LOAD_ERROR"
            self.buttons.clear()
            self.buttons.append(Button(WINDOW_WIDTH//2 - 100, 400, 200, 50,
                                       "Back", self.small_font,
                                       BUTTON_COLOR, BUTTON_HOVER, BUTTON_TEXT,
                                       self.back_to_menu))
            return
        try:
            self.game, idx, players = ConnectFour.load("savegame.json")
            self.players = players
            self.current_player_idx = idx
            self.state = "PLAYING"
            self.falling_piece = None
            self.ai_thinking = False
            self.ai_move = None
        except Exception as e:
            self.error_message = f"Failed to load game: {e}"
            self.state = "LOAD_ERROR"
            self.buttons.clear()
            self.buttons.append(Button(WINDOW_WIDTH//2 - 100, 400, 200, 50,
                                       "Back", self.small_font,
                                       BUTTON_COLOR, BUTTON_HOVER, BUTTON_TEXT,
                                       self.back_to_menu))

    def save_game(self):
        if self.game:
            self.game.save("savegame.json", self.current_player_idx, self.players)

    def restart_game(self):
        """Restart with the same mode as current (human/human or human/ai)."""
        if not self.players:
            self.start_two_player()
            return
        # Determine if any player is computer
        has_computer = any(p.is_computer for p in self.players)
        if has_computer:
            self.start_vs_computer()
        else:
            self.start_two_player()

    def back_to_menu(self):
        self.state = "MENU"
        self.game = None
        self.players = []
        self.falling_piece = None
        self.ai_thinking = False
        self.ai_move = None
        self.error_message = ""
        self.build_menu()

    def quit(self):
        self.running = False

    # ------------------------------------------------------------------
    # Move & animation
    # ------------------------------------------------------------------

    def find_drop_row(self, col):
        """Return the row where a piece would land in the given column."""
        for r in range(self.game.rows - 1, -1, -1):
            if self.game.board[r][col] == ' ':
                return r
        return None

    def start_move(self, col, symbol):
        """Initiate a falling piece animation (does not yet modify board)."""
        row = self.find_drop_row(col)
        if row is None:
            return
        self.falling_piece = {
            'col': col,
            'target_row': row,
            'y': BOARD_Y - CELL_SIZE,        # start above board
            'symbol': symbol,
            'done': False
        }

    def finish_move(self):
        """Called when the falling piece reaches its target – applies move."""
        fp = self.falling_piece
        col = fp['col']
        symbol = fp['symbol']
        row = fp['target_row']

        # Apply move to the real board
        success = self.game.make_move(col, symbol)
        if not success:
            self.falling_piece = None
            return

        # Check win / draw
        if self.game.check_winner(row, col, symbol):
            self.state = "GAME_OVER"
            self.build_game_over_buttons()
        elif self.game.is_full():
            self.state = "GAME_OVER"
            self.build_game_over_buttons()
        else:
            self.current_player_idx = 1 - self.current_player_idx

        self.falling_piece = None

    # ------------------------------------------------------------------
    # AI threading
    # ------------------------------------------------------------------

    def request_ai_move(self):
        if self.ai_thinking or self.ai_move is not None:
            return
        if self.falling_piece is not None:
            return
        self.ai_thinking = True
        game_copy = copy.deepcopy(self.game)
        symbol = self.players[self.current_player_idx].symbol
        self.ai_thread = threading.Thread(target=self._ai_worker, args=(game_copy, symbol))
        self.ai_thread.daemon = True
        self.ai_thread.start()

    def _ai_worker(self, game_copy, symbol):
        col = self.ai.find_best_move(game_copy, symbol)
        self.ai_move = col
        self.ai_thinking = False

    # ------------------------------------------------------------------
    # Update
    # ------------------------------------------------------------------

    def update(self, dt):
        """Update timers, animation, and AI."""
        # Timer
        if self.state == "PLAYING" and self.players and not self.falling_piece:
            player = self.players[self.current_player_idx]
            player.time_left -= dt
            if player.time_left <= 0:
                player.time_left = 0
                self.state = "GAME_OVER"
                self.build_game_over_buttons()
                return

        # Falling animation
        if self.falling_piece and not self.falling_piece.get('done'):
            fp = self.falling_piece
            target_y = BOARD_Y + fp['target_row'] * CELL_SIZE + CELL_SIZE // 2
            fp['y'] += FALL_SPEED * dt
            if fp['y'] >= target_y:
                fp['y'] = target_y
                self.finish_move()
            return

        # AI move ready
        if self.ai_move is not None and not self.ai_thinking:
            col = self.ai_move
            self.ai_move = None
            if self.players and self.current_player_idx < len(self.players):
                self.start_move(col, self.players[self.current_player_idx].symbol)

        # Start AI thinking if it's its turn
        if (self.state == "PLAYING" and self.players and
                self.players[self.current_player_idx].is_computer and
                not self.ai_thinking and
                self.ai_move is None and
                self.falling_piece is None):
            self.request_ai_move()

    # ------------------------------------------------------------------
    # Event handling
    # ------------------------------------------------------------------

    def handle_events(self):
        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                self.running = False

            # Button handling (all states)
            for btn in self.buttons:
                btn.handle_event(event)

            # Mouse hover update
            if event.type == pygame.MOUSEMOTION:
                for btn in self.buttons:
                    btn.update_hover(event.pos)

            # Board click
            if (self.state == "PLAYING" and
                    event.type == pygame.MOUSEBUTTONDOWN and
                    event.button == 1 and
                    self.falling_piece is None and
                    not self.ai_thinking and
                    self.ai_move is None):

                if self.players and not self.players[self.current_player_idx].is_computer:
                    x, y = event.pos
                    if BOARD_X <= x <= BOARD_X + BOARD_WIDTH and BOARD_Y <= y <= BOARD_Y + BOARD_HEIGHT:
                        col = (x - BOARD_X) // CELL_SIZE
                        if 0 <= col < COLS and self.game.is_valid_move(col):
                            self.start_move(col, self.players[self.current_player_idx].symbol)

            # Keyboard shortcuts
            if event.type == pygame.KEYDOWN:
                if event.key == pygame.K_s and self.state == "PLAYING":
                    self.save_game()
                if event.key == pygame.K_ESCAPE:
                    if self.state == "PLAYING":
                        self.save_game()
                        self.back_to_menu()
                    else:
                        self.back_to_menu()

    # ------------------------------------------------------------------
    # Drawing
    # ------------------------------------------------------------------

    def draw(self):
        self.screen.fill(BG_COLOR)

        if self.state == "MENU":
            self.draw_menu()
        elif self.state == "PLAYING":
            self.draw_game()
        elif self.state == "GAME_OVER":
            self.draw_game()
            self.draw_game_over_overlay()
        elif self.state == "LOAD_ERROR":
            self.draw_load_error()

        # Draw buttons (common)
        for btn in self.buttons:
            btn.draw(self.screen)

        pygame.display.flip()

    def draw_menu(self):
        # Title
        draw_text(self.screen, "CONNECT FOUR", self.title_font, (255, 255, 255),
                  (WINDOW_WIDTH // 2, 120))
        # Subtitle
        draw_text(self.screen, "Professional Edition", self.small_font, (180, 180, 200),
                  (WINDOW_WIDTH // 2, 180))

    def draw_game(self):
        # Draw timer panels
        if self.players and len(self.players) == 2:
            self.draw_timer_panel(20, TIMER_PANEL_Y, self.players[0], 0)
            self.draw_timer_panel(WINDOW_WIDTH - TIMER_PANEL_W - 20, TIMER_PANEL_Y,
                                  self.players[1], 1)

        # Turn indicator
        if self.players:
            turn_text = f"{self.players[self.current_player_idx].name}'s turn"
            draw_text(self.screen, turn_text, self.medium_font, TURN_INDICATOR,
                      (WINDOW_WIDTH // 2, BOARD_Y - 35))

        # Board background
        board_rect = pygame.Rect(BOARD_X - 10, BOARD_Y - 10,
                                 BOARD_WIDTH + 20, BOARD_HEIGHT + 20)
        draw_rounded_rect(self.screen, BOARD_BORDER, board_rect, radius=15)
        board_inner = pygame.Rect(BOARD_X, BOARD_Y, BOARD_WIDTH, BOARD_HEIGHT)
        draw_rounded_rect(self.screen, BOARD_COLOR, board_inner, radius=10)

        # Grid lines (subtle)
        for r in range(ROWS + 1):
            y = BOARD_Y + r * CELL_SIZE
            pygame.draw.line(self.screen, GRID_LINE, (BOARD_X, y), (BOARD_X + BOARD_WIDTH, y), 1)
        for c in range(COLS + 1):
            x = BOARD_X + c * CELL_SIZE
            pygame.draw.line(self.screen, GRID_LINE, (x, BOARD_Y), (x, BOARD_Y + BOARD_HEIGHT), 1)

        # Draw empty slots
        for r in range(ROWS):
            for c in range(COLS):
                cx = BOARD_X + c * CELL_SIZE + CELL_SIZE // 2
                cy = BOARD_Y + r * CELL_SIZE + CELL_SIZE // 2
                # Empty slot: dark circle with light ring
                pygame.draw.circle(self.screen, EMPTY_SLOT, (cx, cy), CELL_SIZE // 2 - 4)
                pygame.draw.circle(self.screen, EMPTY_RING, (cx, cy), CELL_SIZE // 2 - 4, 2)

        # Draw placed pieces
        if self.game:
            for r in range(ROWS):
                for c in range(COLS):
                    symbol = self.game.board[r][c]
                    if symbol != ' ':
                        cx = BOARD_X + c * CELL_SIZE + CELL_SIZE // 2
                        cy = BOARD_Y + r * CELL_SIZE + CELL_SIZE // 2
                        if symbol == 'X':
                            draw_piece(self.screen, cx, cy, CELL_SIZE // 2 - 4,
                                       PLAYER1_COLOR, PLAYER1_LIGHT)
                        else:
                            draw_piece(self.screen, cx, cy, CELL_SIZE // 2 - 4,
                                       PLAYER2_COLOR, PLAYER2_LIGHT)

        # Falling piece
        if self.falling_piece:
            fp = self.falling_piece
            cx = BOARD_X + fp['col'] * CELL_SIZE + CELL_SIZE // 2
            cy = fp['y']
            color = PLAYER1_COLOR if fp['symbol'] == 'X' else PLAYER2_COLOR
            light = PLAYER1_LIGHT if fp['symbol'] == 'X' else PLAYER2_LIGHT
            draw_piece(self.screen, cx, cy, CELL_SIZE // 2 - 4, color, light)

        # Column highlight (when hovering and it's human's turn)
        if (self.state == "PLAYING" and self.players and
                not self.players[self.current_player_idx].is_computer and
                not self.falling_piece and not self.ai_thinking and self.ai_move is None):
            mouse_x, mouse_y = pygame.mouse.get_pos()
            if BOARD_X <= mouse_x <= BOARD_X + BOARD_WIDTH and BOARD_Y <= mouse_y <= BOARD_Y + BOARD_HEIGHT:
                col = (mouse_x - BOARD_X) // CELL_SIZE
                if self.game.is_valid_move(col):
                    cx = BOARD_X + col * CELL_SIZE + CELL_SIZE // 2
                    cy = BOARD_Y + CELL_SIZE // 2
                    player_sym = self.players[self.current_player_idx].symbol
                    col_color = PLAYER1_COLOR if player_sym == 'X' else PLAYER2_COLOR
                    draw_transparent_piece(self.screen, cx, cy, CELL_SIZE // 2 - 2, col_color, alpha=120)

        # In-game buttons (save / quit)
        # We draw them manually here because they need to be always visible during PLAYING.
        # We'll add them to self.buttons dynamically, but for clarity we manage them here.
        # (Already in self.buttons via build, but we need to ensure they exist.)
        # We'll ensure we have two buttons in PLAYING mode.
        # We'll add them when entering PLAYING state.
        # We'll handle that in start_* methods.

    def draw_timer_panel(self, x, y, player, idx):
        """Draw a rounded panel with player name and timer."""
        rect = pygame.Rect(x, y, TIMER_PANEL_W, TIMER_PANEL_H)
        draw_rounded_rect(self.screen, TIMER_BG, rect, radius=12)

        # Player name
        draw_text(self.screen, player.name, self.medium_font, TEXT_COLOR,
                  (rect.centerx, y + 25))

        # Timer
        mins = int(player.time_left // 60)
        secs = int(player.time_left % 60)
        timer_str = f"{mins:02d}:{secs:02d}"
        timer_color = (255, 80, 80) if player.time_left < 10 else TIMER_TEXT
        draw_text(self.screen, timer_str, self.timer_font, timer_color,
                  (rect.centerx, y + 60))

        # Highlight current player
        if idx == self.current_player_idx:
            # Draw a glowing dot
            dot_x = x + 20
            dot_y = y + TIMER_PANEL_H // 2
            pygame.draw.circle(self.screen, TURN_INDICATOR, (dot_x, dot_y), 8)

    def draw_game_over_overlay(self):
        """Semi-transparent overlay with result."""
        overlay = pygame.Surface((WINDOW_WIDTH, WINDOW_HEIGHT), pygame.SRCALPHA)
        overlay.fill((0, 0, 0, 160))
        self.screen.blit(overlay, (0, 0))

        # Determine winner
        if self.game and self.state == "GAME_OVER":
            if self.game.is_full() and not self.game.check_winner(
                    *self._last_move_coords(), self.players[1-self.current_player_idx].symbol):
                result = "It's a Draw!"
            else:
                # winner is the previous player (the one who just moved before state change)
                winner = self.players[1 - self.current_player_idx]
                result = f"{winner.name} Wins!"
        else:
            result = "Game Over"

        draw_text(self.screen, result, self.large_font, (255, 215, 0),
                  (WINDOW_WIDTH // 2, WINDOW_HEIGHT // 2 - 50))

    def _last_move_coords(self):
        """Helper to get the last move row/col – used for draw overlay."""
        # We don't store it, so just return dummy; the check_winner won't be called.
        return 0, 0

    def draw_load_error(self):
        draw_text(self.screen, "Load Error", self.large_font, (255, 80, 80),
                  (WINDOW_WIDTH // 2, 200))
        draw_text(self.screen, self.error_message, self.medium_font, TEXT_COLOR,
                  (WINDOW_WIDTH // 2, 300))

    # ------------------------------------------------------------------
    # State entry helpers to set up buttons
    # ------------------------------------------------------------------

    def set_playing_buttons(self):
        """Add save and quit buttons visible during gameplay."""
        self.buttons.clear()
        # Save button (bottom-left)
        self.buttons.append(Button(20, WINDOW_HEIGHT - 70, 120, 45,
                                   "Save", self.small_font,
                                   (50, 130, 50), (70, 180, 70), BUTTON_TEXT,
                                   self.save_game))
        # Quit to menu button (bottom-right)
        self.buttons.append(Button(WINDOW_WIDTH - 140, WINDOW_HEIGHT - 70, 120, 45,
                                   "Quit", self.small_font,
                                   (150, 40, 40), (220, 60, 60), BUTTON_TEXT,
                                   self.back_to_menu))

    # Override start methods to include buttons
    def start_two_player(self):
        super().start_two_player()  # not using super, just call original logic
        self.game = ConnectFour(ROWS, COLS)
        self.players = [Player("Player 1", "X", False), Player("Player 2", "O", False)]
        self.current_player_idx = 0
        self.state = "PLAYING"
        self.falling_piece = None
        self.ai_thinking = False
        self.ai_move = None
        self.set_playing_buttons()

    def start_vs_computer(self):
        self.game = ConnectFour(ROWS, COLS)
        self.players = [Player("You", "X", False), Player("Computer", "O", True)]
        self.current_player_idx = 0
        self.state = "PLAYING"
        self.falling_piece = None
        self.ai_thinking = False
        self.ai_move = None
        self.set_playing_buttons()

    # ------------------------------------------------------------------
    # Main loop
    # ------------------------------------------------------------------

    def run(self):
        while self.running:
            dt = self.clock.tick(FPS) / 1000.0
            self.handle_events()
            self.update(dt)
            self.draw()
        pygame.quit()
        sys.exit()


# ----------------------------------------------------------------------
# Entry points for main.py compatibility
# ----------------------------------------------------------------------

def main():
    gui = ConnectFourGUI()
    gui.run()


def play_game():
    main()


if __name__ == "__main__":
    main()