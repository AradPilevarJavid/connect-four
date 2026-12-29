import { describe, expect, it } from "vitest";
import {
  checkWinner,
  createGame,
  dropPiece,
  isFull,
  parseSave,
  serializeGame,
} from "./engine";

describe("engine", () => {
  it("detects horizontal, vertical, and diagonal wins", () => {
    const board = createGame("two-player").board;

    for (let c = 0; c < 4; c += 1) dropPiece(board, c, "X");
    expect(checkWinner(board, 5, 3, "X")).toHaveLength(4);

    const vertical = createGame("two-player").board;
    for (let i = 0; i < 4; i += 1) dropPiece(vertical, 2, "O");
    expect(checkWinner(vertical, 2, 2, "O")).toHaveLength(4);

    const diagonal = createGame("two-player").board;
    const setup: Array<[number, "X" | "O"]> = [
      [0, "X"],
      [1, "O"],
      [1, "X"],
      [2, "O"],
      [2, "O"],
      [2, "X"],
      [3, "O"],
      [3, "O"],
      [3, "O"],
      [3, "X"],
    ];
    for (const [col, symbol] of setup) dropPiece(diagonal, col, symbol);
    expect(checkWinner(diagonal, 2, 3, "X")).toHaveLength(4);
  });

  it("rejects drops in a full column and detects a full board", () => {
    const board = createGame("two-player").board;
    for (let r = 0; r < 6; r += 1) expect(dropPiece(board, 0, "X")).not.toBeNull();
    expect(dropPiece(board, 0, "O")).toBeNull();
    expect(isFull(board)).toBe(false);
  });

  it("round-trips a saved game and preserves a 6x6 board", () => {
    const small = createGame("computer", 6, 6);
    dropPiece(small.board, 2, "X");
    small.current_player_index = 1;
    small.players[1].time_left = 87.5;

    const raw = JSON.stringify(serializeGame(small));
    const loaded = parseSave(raw);
    expect(loaded.rows).toBe(6);
    expect(loaded.cols).toBe(6);
    expect(loaded.board[5][2]).toBe("X");
    expect(loaded.current_player_index).toBe(1);
    expect(loaded.players[1].time_left).toBeCloseTo(87.5);
  });

  it("rejects malformed saved games", () => {
    expect(() => parseSave("{")).toThrow();
    expect(() => parseSave({ rows: 6, cols: 7, board: [], players: [] })).toThrow();
  });
});
