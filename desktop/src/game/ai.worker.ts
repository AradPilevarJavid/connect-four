/// <reference lib="webworker" />

import { findBestMove } from "./ai";
import type { Cell, Mark } from "./types";

interface AiRequest {
  id: number;
  rows: number;
  cols: number;
  board: Cell[][];
  symbol: Mark;
  depth?: number;
}

const ctx = self as unknown as DedicatedWorkerGlobalScope;

ctx.onmessage = (event: MessageEvent<AiRequest>) => {
  const { id, rows, cols, board, symbol, depth } = event.data;
  const started = Date.now();
  const col = findBestMove({ rows, cols, board }, symbol, { depth: depth ?? 8 });
  ctx.postMessage({ id, col, elapsedMs: Date.now() - started });
};
