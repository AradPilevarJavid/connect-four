import { hasLine, type SearchBoard, type SearchResult } from "./ai";
import { cloneBoard, dropPiece, otherMark } from "./engine";
import type { Cell, Mark } from "./types";

interface Node {
  col: number;
  next: Mark;
  winner: Mark | null;
  parent: Node | null;
  children: Node[];
  untried: number[];
  visits: number;
  score: number;
}

export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

function legalColumns(board: Cell[][]): number[] {
  return board[0].flatMap((cell, col) => cell === " " ? [col] : []);
}

function createNode(
  board: Cell[][], col: number, next: Mark, winner: Mark | null, parent: Node | null,
): Node {
  return {
    col, next, winner, parent, children: [], untried: winner ? [] : legalColumns(board),
    visits: 0, score: 0,
  };
}

function selectChild(node: Node): Node {
  const exploration = 2 * Math.log(node.visits);
  const uct = (child: Node) => child.score / child.visits + Math.sqrt(exploration / child.visits);
  return node.children.reduce((best, child) => uct(child) > uct(best) ? child : best);
}

export function searchMcts(
  game: SearchBoard,
  symbol: Mark,
  options: { iterations?: number; timeLimitMs?: number; seed?: number } = {},
): SearchResult {
  const random = seededRandom(options.seed ?? Math.floor(Math.random() * 2 ** 32));
  const deadline = performance.now() + (options.timeLimitMs ?? 2800);
  const root = createNode(game.board, -1, symbol, null, null);
  const fallback = root.untried[0] ?? -1;
  if (fallback === -1) return { col: -1, nodes: 0 };

  let nodes = 0;
  const tacticalBoard = cloneBoard(game.board);
  for (const col of root.untried) {
    const row = dropPiece(tacticalBoard, col, symbol)!;
    nodes += 1;
    if (hasLine(tacticalBoard, row, col, symbol)) return { col, nodes };
    tacticalBoard[row][col] = " ";
  }

  const randomIndex = (length: number) => Math.floor(random() * length);
  const iterations = options.iterations ?? 5000;
  for (let iteration = 0; iteration < iterations && performance.now() < deadline; iteration += 1) {
    const board = cloneBoard(game.board);
    let node = root;

    // Selection replays tree moves on a single board per iteration.
    while (node.untried.length === 0 && node.children.length > 0) {
      const child = selectChild(node);
      dropPiece(board, child.col, node.next);
      nodes += 1;
      node = child;
    }

    if (node.untried.length > 0) {
      const [col] = node.untried.splice(randomIndex(node.untried.length), 1);
      const row = dropPiece(board, col, node.next)!;
      nodes += 1;
      const winner = hasLine(board, row, col, node.next) ? node.next : null;
      const child = createNode(board, col, otherMark(node.next), winner, node);
      node.children.push(child);
      node = child;
    }

    let winner = node.winner;
    let turn = node.next;
    const moves = winner ? [] : legalColumns(board);
    while (!winner && moves.length > 0) {
      const index = randomIndex(moves.length);
      const col = moves[index];
      const row = dropPiece(board, col, turn)!;
      nodes += 1;
      if (hasLine(board, row, col, turn)) winner = turn;
      if (row === 0) moves.splice(index, 1);
      turn = otherMark(turn);
    }

    // A child's value is from the perspective of the player who made its move.
    for (let cursor: Node | null = node; cursor; cursor = cursor.parent) {
      cursor.visits += 1;
      cursor.score += winner === null ? 0.5 : Number(winner !== cursor.next);
    }
  }

  const best = root.children.reduce<Node | null>(
    (best, child) => !best || child.visits > best.visits ? child : best, null,
  );
  return { col: best?.col ?? fallback, nodes };
}
