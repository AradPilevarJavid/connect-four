import { useLayoutEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { getDropRow } from "../game/engine";
import type { Coord, GameState, MatchResult } from "../game/types";

export type SelectionSource = "pointer" | "keyboard";

interface BoardProps {
  game: GameState;
  activeCol: number;
  selectionSource: SelectionSource;
  onActiveColChange: (col: number, source: SelectionSource) => void;
  onDrop: (col: number) => void;
  isHumanTurn: boolean;
  lastMove: Coord | null;
  result: MatchResult | null;
}

function cellKey(row: number, col: number) {
  return `${row}:${col}`;
}

export default function Board({
  game,
  activeCol,
  selectionSource,
  onActiveColChange,
  onDrop,
  isHumanTurn,
  lastMove,
  result,
}: BoardProps) {
  const { board, rows, cols, players, current_player_index: currentIndex } = game;
  const activeSymbol = players[currentIndex].symbol;
  const winningCells = new Set((result?.cells ?? []).map((cell) => cellKey(cell.row, cell.col)));
  const rowsList = Array.from({ length: rows }, (_, row) => row);
  const colsList = Array.from({ length: cols }, (_, col) => col);
  const activeDropRow = getDropRow(board, activeCol);
  const landingRow = isHumanTurn ? activeDropRow : null;
  const columnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const gridStyle = {
    "--cols": cols,
    gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
  } as CSSProperties;
  const overlayStyle = {
    ...gridStyle,
    gridTemplateRows: "1fr",
  } as CSSProperties;

  useLayoutEffect(() => {
    if (selectionSource === "keyboard") {
      const button = columnRefs.current[activeCol];
      if (button && document.activeElement !== button) {
        button.focus({ preventScroll: true });
      }
      return;
    }

    const focused = document.activeElement;
    if (
      focused instanceof HTMLElement &&
      focused.classList.contains("column-btn") &&
      focused.dataset.col !== String(activeCol)
    ) {
      focused.blur();
    }
  }, [activeCol, selectionSource]);

  return (
    <div className="board-area">
      <div className="board-labels" style={gridStyle}>
        {colsList.map((col) => (
          <span key={col} className={col === activeCol ? "active" : ""}>
            {col + 1}
          </span>
        ))}
      </div>

      <div className="board-frame">
        <div className="board-grid" style={gridStyle}>
          {rowsList.map((row) =>
            colsList.map((col) => {
              const cell = board[row][col];
              const isLastMove = lastMove?.row === row && lastMove?.col === col;
              const isWinning = winningCells.has(cellKey(row, col));
              const showGhost =
                cell === " " &&
                isHumanTurn &&
                col === activeCol &&
                landingRow === row;
              const discStyle = { "--fall-rows": row + 2 } as CSSProperties;

              return (
                <div
                  key={cellKey(row, col)}
                  className={`cell${isWinning ? " winning" : ""}`}
                  data-row={row}
                  data-col={col}
                >
                  {cell !== " " && (
                    <div
                      className={`disc disc-${cell}${isLastMove ? " dropping" : ""}`}
                      style={isLastMove ? discStyle : undefined}
                    />
                  )}
                  {showGhost && <div className={`disc ghost disc-${activeSymbol}`} />}
                </div>
              );
            }),
          )}
        </div>

        <div className="column-overlay" style={overlayStyle}>
          {colsList.map((col) => {
            const valid = getDropRow(board, col) !== null;
            return (
              <button
                key={col}
                ref={(node) => {
                  columnRefs.current[col] = node;
                }}
                type="button"
                className={`column-btn${col === activeCol ? " active" : ""}${
                  valid ? "" : " full"
                }`}
                data-testid={`column-${col}`}
                data-col={col}
                aria-label={`Drop in column ${col + 1}`}
                aria-disabled={!isHumanTurn || !valid}
                tabIndex={col === activeCol ? 0 : -1}
                onClick={() => onDrop(col)}
                onPointerEnter={() => onActiveColChange(col, "pointer")}
                onFocus={() => onActiveColChange(col, "keyboard")}
                onMouseDown={(event) => event.preventDefault()}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
