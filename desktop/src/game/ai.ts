import type { Cell, Mark } from "./types";
import { otherMark } from "./engine";

export interface SearchBoard {
  board: Cell[][];
  rows: number;
  cols: number;
}

const WIN_SCORE = 1_000_000;

export function hasLine(board: Cell[][], row: number, col: number, symbol: Mark): boolean {
  const rows = board.length;
  const cols = board[0].length;
  const directions: Array<[number, number]> = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (const [dr, dc] of directions) {
    let count = 1;
    let r = row + dr;
    let c = col + dc;
    while (r >= 0 && r < rows && c >= 0 && c < cols && board[r][c] === symbol) {
      count += 1;
      r += dr;
      c += dc;
    }
    r = row - dr;
    c = col - dc;
    while (r >= 0 && r < rows && c >= 0 && c < cols && board[r][c] === symbol) {
      count += 1;
      r -= dr;
      c -= dc;
    }
    if (count >= 4) return true;
  }
  return false;
}

export function evaluateBoard(board: Cell[][], symbol: Mark): number {
  const rows = board.length;
  const cols = board[0].length;
  const opp = otherMark(symbol);
  let score = 0;

  const centerCol = Math.floor(cols / 2);
  for (let r = 0; r < rows; r += 1) {
    if (board[r][centerCol] === symbol) score += 6;
  }

  const scoreWindow = (window: Cell[]) => {
    const mine = window.reduce((n, cell) => n + (cell === symbol ? 1 : 0), 0);
    const theirs = window.reduce((n, cell) => n + (cell === opp ? 1 : 0), 0);
    const empty = window.reduce((n, cell) => n + (cell === " " ? 1 : 0), 0);
    if (mine === 4) score += 100_000;
    else if (mine === 3 && empty === 1) score += 100;
    else if (mine === 2 && empty === 2) score += 10;
    if (theirs === 3 && empty === 1) score -= 120;
  };

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols - 3; c += 1) {
      scoreWindow([board[r][c], board[r][c + 1], board[r][c + 2], board[r][c + 3]]);
    }
  }
  for (let c = 0; c < cols; c += 1) {
    for (let r = 0; r < rows - 3; r += 1) {
      scoreWindow([board[r][c], board[r + 1][c], board[r + 2][c], board[r + 3][c]]);
    }
  }
  for (let r = 0; r < rows - 3; r += 1) {
    for (let c = 0; c < cols - 3; c += 1) {
      scoreWindow([board[r][c], board[r + 1][c + 1], board[r + 2][c + 2], board[r + 3][c + 3]]);
    }
  }
  for (let r = 3; r < rows; r += 1) {
    for (let c = 0; c < cols - 3; c += 1) {
      scoreWindow([board[r][c], board[r - 1][c + 1], board[r - 2][c + 2], board[r - 3][c + 3]]);
    }
  }

  return score;
}

function orderedColumns(cols: number): number[] {
  const center = (cols - 1) / 2;
  return Array.from({ length: cols }, (_, col) => col).sort(
    (a, b) => Math.abs(a - center) - Math.abs(b - center) || a - b,
  );
}

function dropForSearch(board: Cell[][], col: number, symbol: Mark): number | null {
  for (let row = board.length - 1; row >= 0; row -= 1) {
    if (board[row][col] === " ") {
      board[row][col] = symbol;
      return row;
    }
  }
  return null;
}

export interface AiOptions {
  depth?: number;
  timeLimitMs?: number;
}

export interface SearchResult {
  col: number;
  nodes: number;
}

export function findBestMove(game: SearchBoard, symbol: Mark, options?: AiOptions): number {
  return searchMinimax(game, symbol, options).col;
}

export function searchMinimax(
  game: SearchBoard,
  symbol: Mark,
  options: AiOptions = {},
): SearchResult {
  const maxDepth = options.depth ?? 8;
  const timeLimitMs = options.timeLimitMs ?? 2800;
  const board = game.board.map((row) => row.slice());
  const cols = game.cols;
  const order = orderedColumns(cols);
  const deadline = performance.now() + timeLimitMs;
  let nodes = 0;
  let aborted = false;
  let nextClockCheck = 64;

  const validMoves = () => {
    const moves: number[] = [];
    for (const col of order) {
      if (board[0][col] === " ") moves.push(col);
    }
    return moves;
  };

  const initialMoves = validMoves();
  if (initialMoves.length === 0) return { col: -1, nodes };

  const checkTime = () => {
    if (nodes >= nextClockCheck && performance.now() >= deadline) aborted = true;
    if (nodes >= nextClockCheck) nextClockCheck = nodes + 64;
    return aborted;
  };

  let bestCol = initialMoves[0];

  const search = (depth: number, alpha: number, beta: number, maximizing: boolean): number => {
    if (checkTime()) return 0;
    const moves = validMoves();
    if (moves.length === 0) return 0;
    if (depth === 0) return evaluateBoard(board, symbol);

    if (maximizing) {
      let value = -Infinity;
      for (const col of moves) {
        const row = dropForSearch(board, col, symbol);
        if (row === null) continue;
        nodes += 1;
        if (hasLine(board, row, col, symbol)) {
          board[row][col] = " ";
          return WIN_SCORE + depth;
        }
        const score = search(depth - 1, alpha, beta, false);
        board[row][col] = " ";
        if (score > value) value = score;
        if (value > alpha) alpha = value;
        if (alpha >= beta || aborted) break;
      }
      return value === -Infinity ? evaluateBoard(board, symbol) : value;
    }

    const opp = otherMark(symbol);
    let value = Infinity;
    for (const col of moves) {
      const row = dropForSearch(board, col, opp);
      if (row === null) continue;
      nodes += 1;
      if (hasLine(board, row, col, opp)) {
        board[row][col] = " ";
        return -WIN_SCORE - depth;
      }
      const score = search(depth - 1, alpha, beta, true);
      board[row][col] = " ";
      if (score < value) value = score;
      if (value < beta) beta = value;
      if (alpha >= beta || aborted) break;
    }
    return value === Infinity ? evaluateBoard(board, symbol) : value;
  };

  for (let depth = 1; depth <= maxDepth; depth += 1) {
    if (performance.now() >= deadline) break;
    const rootMoves = validMoves();
    if (rootMoves.length === 0) break;
    if (bestCol >= 0 && rootMoves.includes(bestCol)) {
      rootMoves.splice(rootMoves.indexOf(bestCol), 1);
      rootMoves.unshift(bestCol);
    }

    let alpha = -Infinity;
    let depthBest = rootMoves[0];
    let depthScore = -Infinity;
    let completed = true;

    for (const col of rootMoves) {
      const row = dropForSearch(board, col, symbol);
      if (row === null) continue;
      nodes += 1;
      let score: number;
      if (hasLine(board, row, col, symbol)) {
        score = WIN_SCORE + depth;
      } else {
        score = search(depth - 1, alpha, Infinity, false);
      }
      board[row][col] = " ";
      if (aborted || performance.now() >= deadline) {
        completed = false;
        break;
      }
      if (score > depthScore) {
        depthScore = score;
        depthBest = col;
      }
      if (score > alpha) alpha = score;
    }

    if (!completed) break;
    bestCol = depthBest;
  }

  return { col: bestCol, nodes };
}
