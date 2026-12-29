export type Mark = "X" | "O";
export type Cell = " " | Mark;
export type GameMode = "two-player" | "computer";

export interface PlayerState {
  name: string;
  symbol: Mark;
  is_computer: boolean;
  time_left: number;
}

export interface GameState {
  rows: number;
  cols: number;
  board: Cell[][];
  current_player_index: number;
  players: PlayerState[];
}

export interface SavedGame {
  rows: number;
  cols: number;
  board: Cell[][];
  current_player_index: number;
  players: PlayerState[];
}

export interface Coord {
  row: number;
  col: number;
}

export interface MatchResult {
  kind: "win" | "draw";
  symbol?: Mark;
  cells: Coord[];
  reason?: "connect" | "timeout";
}
