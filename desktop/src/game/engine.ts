import type { Cell, Coord, GameMode, GameState, Mark, PlayerState, SavedGame } from "./types";

export const DEFAULT_ROWS = 6;
export const DEFAULT_COLS = 7;
export const STARTING_TIME = 100;

export function emptyBoard(rows: number, cols: number): Cell[][] {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => " " as Cell),
  );
}

export function cloneBoard(board: Cell[][]): Cell[][] {
  return board.map((row) => row.slice());
}

export function otherMark(symbol: Mark): Mark {
  return symbol === "X" ? "O" : "X";
}

export function createGame(
  mode: GameMode,
  rows: number = DEFAULT_ROWS,
  cols: number = DEFAULT_COLS,
): GameState {
  const players: PlayerState[] =
    mode === "computer"
      ? [
          { name: "You", symbol: "X", is_computer: false, time_left: STARTING_TIME },
          { name: "Computer", symbol: "O", is_computer: true, time_left: STARTING_TIME },
        ]
      : [
          { name: "Player 1", symbol: "X", is_computer: false, time_left: STARTING_TIME },
          { name: "Player 2", symbol: "O", is_computer: false, time_left: STARTING_TIME },
        ];

  return {
    rows,
    cols,
    board: emptyBoard(rows, cols),
    current_player_index: 0,
    players,
  };
}

export function getDropRow(board: Cell[][], col: number): number | null {
  const cols = board[0]?.length ?? 0;
  if (!Number.isInteger(col) || col < 0 || col >= cols) return null;
  for (let row = board.length - 1; row >= 0; row -= 1) {
    if (board[row][col] === " ") return row;
  }
  return null;
}

export function isValidMove(board: Cell[][], col: number): boolean {
  return getDropRow(board, col) !== null;
}

export function dropPiece(board: Cell[][], col: number, symbol: Mark): number | null {
  const row = getDropRow(board, col);
  if (row === null) return null;
  board[row][col] = symbol;
  return row;
}

export function checkWinner(
  board: Cell[][],
  row: number,
  col: number,
  symbol: Mark,
): Coord[] | null {
  const rows = board.length;
  const cols = board[0]?.length ?? 0;
  const directions: Array<[number, number]> = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  const inBounds = (r: number, c: number) =>
    r >= 0 && r < rows && c >= 0 && c < cols;

  for (const [dr, dc] of directions) {
    const line: Coord[] = [{ row, col }];

    let r = row + dr;
    let c = col + dc;
    while (inBounds(r, c) && board[r][c] === symbol) {
      line.push({ row: r, col: c });
      r += dr;
      c += dc;
    }

    r = row - dr;
    c = col - dc;
    while (inBounds(r, c) && board[r][c] === symbol) {
      line.unshift({ row: r, col: c });
      r -= dr;
      c -= dc;
    }

    if (line.length >= 4) {
      const start = line.findIndex((cell) => cell.row === row && cell.col === col);
      const offset = Math.max(0, Math.min(start, line.length - 4));
      const unique = new Map<string, Coord>();
      for (const cell of line.slice(offset, offset + 4)) {
        unique.set(`${cell.row}:${cell.col}`, cell);
      }
      const result: Coord[] = [];
      for (const cell of line) {
        const key = `${cell.row}:${cell.col}`;
        if (unique.has(key) && !result.some((p) => p.row === cell.row && p.col === cell.col)) {
          result.push(cell);
        }
        if (result.length === 4) break;
      }
      return result;
    }
  }
  return null;
}

export function isFull(board: Cell[][]): boolean {
  return board[0].every((cell) => cell !== " ");
}

export function findFirstWin(board: Cell[][]): Coord[] | null {
  for (let r = 0; r < board.length; r += 1) {
    for (let c = 0; c < board[0].length; c += 1) {
      const cell = board[r][c];
      if (cell !== " ") {
        const cells = checkWinner(board, r, c, cell);
        if (cells) return cells;
      }
    }
  }
  return null;
}

export function serializeGame(game: GameState): SavedGame {
  return {
    rows: game.rows,
    cols: game.cols,
    board: cloneBoard(game.board),
    current_player_index: game.current_player_index,
    players: game.players.map((player) => ({ ...player })),
  };
}

function isMark(value: unknown): value is Mark {
  return value === "X" || value === "O";
}

function assertInteger(value: unknown, name: string, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${name} must be an integer between ${min} and ${max}.`);
  }
  return value;
}

export function parseSave(input: string | unknown): GameState {
  let data: unknown = input;
  if (typeof input === "string") {
    try {
      data = JSON.parse(input);
    } catch {
      throw new Error("The save file is not valid JSON.");
    }
  }
  if (!data || typeof data !== "object") {
    throw new Error("The save file is empty or malformed.");
  }

  const record = data as Record<string, unknown>;
  const rows = assertInteger(record.rows, "rows", 4, 12);
  const cols = assertInteger(record.cols, "cols", 4, 14);
  if (!Array.isArray(record.board) || record.board.length !== rows) {
    throw new Error("The saved board size does not match its dimensions.");
  }

  const board: Cell[][] = record.board.map((row) => {
    if (!Array.isArray(row) || row.length !== cols) {
      throw new Error("The saved board contains an invalid row.");
    }
    return row.map((cell) => {
      if (cell !== " " && !isMark(cell)) {
        throw new Error("The saved board contains an unknown symbol.");
      }
      return cell as Cell;
    });
  });

  if (!Array.isArray(record.players) || record.players.length !== 2) {
    throw new Error("A saved game must contain exactly two players.");
  }

  const players: PlayerState[] = record.players.map((rawPlayer) => {
    if (!rawPlayer || typeof rawPlayer !== "object") {
      throw new Error("A saved player entry is malformed.");
    }
    const p = rawPlayer as Record<string, unknown>;
    if (typeof p.name !== "string" || !isMark(p.symbol)) {
      throw new Error("A saved player has an invalid name or symbol.");
    }
    const timeLeft = typeof p.time_left === "number" && Number.isFinite(p.time_left)
      ? Math.max(0, p.time_left)
      : STARTING_TIME;
    return {
      name: p.name,
      symbol: p.symbol,
      is_computer: Boolean(p.is_computer),
      time_left: timeLeft,
    };
  });

  if (players[0].symbol === players[1].symbol) {
    throw new Error("Saved players must use different symbols.");
  }

  const currentIndex = record.current_player_index;
  if (currentIndex !== 0 && currentIndex !== 1) {
    throw new Error("The saved turn index is invalid.");
  }

  const winningCells = findFirstWin(board);
  if (winningCells) {
    throw new Error("The saved game is already finished.");
  }

  return {
    rows,
    cols,
    board,
    current_player_index: currentIndex,
    players,
  };
}
