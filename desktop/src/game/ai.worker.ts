/// <reference lib="webworker" />

import { DEFAULT_AI, searchMove } from "./search";
import type { AiSettings, Cell, Mark } from "./types";

interface AiRequest {
  rows: number;
  cols: number;
  board: Cell[][];
  symbol: Mark;
  settings?: AiSettings;
}

const ctx = self as unknown as DedicatedWorkerGlobalScope;

ctx.onmessage = (event: MessageEvent<AiRequest>) => {
  const { rows, cols, board, symbol, settings = DEFAULT_AI } = event.data;
  ctx.postMessage(searchMove({ rows, cols, board }, symbol, settings));
};
