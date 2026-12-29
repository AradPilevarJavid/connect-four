import { describe, expect, it } from "vitest";
import { createGame, dropPiece, parseSave, serializeGame } from "./engine";
import { searchMcts } from "./mcts";
import type { AiSettings } from "./types";

describe("Monte Carlo tree search", () => {
  it("repeats a fixed iteration search with the same seed and leaves the board intact", () => {
    const game = createGame("ai-vs-ai", 6, 6);
    const before = structuredClone(game.board);
    const options = { seed: 0, iterations: 300, timeLimitMs: Infinity };
    const first = searchMcts(game, "X", options);
    expect(searchMcts(game, "X", options)).toEqual(first);
    expect(first.col).toBeGreaterThanOrEqual(0);
    expect(first.col).toBeLessThan(6);
    expect(first.nodes).toBeGreaterThan(300);
    expect(game.board).toEqual(before);
  });

  it("wins immediately and reports no move when all columns are full", () => {
    const game = createGame("ai-vs-ai");
    for (const col of [0, 1, 2]) dropPiece(game.board, col, "X");
    expect(searchMcts(game, "X", { iterations: 0 }).col).toBe(3);
    for (const row of game.board) row.fill("O");
    expect(searchMcts(game, "X").col).toBe(-1);
  });

  it("round trips settings for both computer players and accepts older saves", () => {
    const mcts: AiSettings = { algorithm: "mcts", difficulty: "hard", seed: 0 };
    const minimax: AiSettings = { algorithm: "minimax", difficulty: "easy" };
    const game = createGame("ai-vs-ai", 6, 6, [mcts, minimax]);
    expect(parseSave(serializeGame(game))).toEqual(game);
    expect(parseSave(serializeGame(createGame("computer"))).players[1].ai).toBeUndefined();
  });
});
