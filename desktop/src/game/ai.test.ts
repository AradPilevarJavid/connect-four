import { describe, expect, it } from "vitest";
import { createGame, dropPiece } from "./engine";
import { findBestMove } from "./ai";

describe("AI", () => {
  it("takes an immediate winning move", () => {
    const game = createGame("computer");
    dropPiece(game.board, 0, "X");
    dropPiece(game.board, 1, "X");
    dropPiece(game.board, 2, "X");
    dropPiece(game.board, 0, "O");
    dropPiece(game.board, 1, "O");

    const col = findBestMove(game, "X", { depth: 2, timeLimitMs: 1000 });
    expect(col).toBe(3);
  });

  it("blocks an opponent's immediate win", () => {
    const game = createGame("computer");
    dropPiece(game.board, 0, "O");
    dropPiece(game.board, 1, "O");
    dropPiece(game.board, 2, "O");
    dropPiece(game.board, 3, "X");
    dropPiece(game.board, 4, "X");

    const col = findBestMove(game, "X", { depth: 2, timeLimitMs: 1000 });
    expect(col).toBe(3);
  });

  it("returns a legal move on an empty 6x6 board", () => {
    const game = createGame("computer", 6, 6);
    const col = findBestMove(game, "O", { depth: 1, timeLimitMs: 500 });
    expect(col).toBeGreaterThanOrEqual(0);
    expect(col).toBeLessThan(6);
  });
});
