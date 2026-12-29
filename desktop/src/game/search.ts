import { searchMinimax, type SearchBoard } from "./ai";
import { searchMcts } from "./mcts";
import type { AiSettings, Mark } from "./types";

export const DEFAULT_AI: AiSettings = { algorithm: "minimax", difficulty: "normal" };

const limits = {
  easy: { depth: 3, iterations: 250, timeLimitMs: 200 },
  normal: { depth: 6, iterations: 2000, timeLimitMs: 800 },
  hard: { depth: 8, iterations: 10000, timeLimitMs: 2800 },
};

export function searchMove(game: SearchBoard, symbol: Mark, settings: AiSettings) {
  const options = limits[settings.difficulty];
  return settings.algorithm === "mcts"
    ? searchMcts(game, symbol, { ...options, seed: settings.seed })
    : searchMinimax(game, symbol, options);
}
