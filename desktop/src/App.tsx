import { useCallback, useEffect, useRef, useState } from "react";
import Board, { type SelectionSource } from "./components/Board";
import GameOverModal from "./components/GameOverModal";
import MenuScreen from "./components/MenuScreen";
import PlayerCard from "./components/PlayerCard";
import { HomeIcon, SaveIcon } from "./components/Icons";
import {
  checkWinner,
  cloneBoard,
  createGame,
  dropPiece,
  isFull,
  isValidMove,
  parseSave,
  serializeGame,
} from "./game/engine";
import { hasSavedGame, readSavedGame, writeSavedGame } from "./game/save";
import type { AiSettings, Coord, GameMode, GameState, MatchResult } from "./game/types";

type Screen = "menu" | "playing";

interface ToastState {
  id: number;
  message: string;
  tone: "info" | "error";
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [game, setGame] = useState<GameState | null>(null);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [aiThinking, setAiThinking] = useState(false);
  const [hasSave, setHasSave] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [lastMove, setLastMove] = useState<Coord | null>(null);
  const [activeCol, setActiveCol] = useState(3);
  const [selectionSource, setSelectionSource] = useState<SelectionSource>("pointer");

  const activeColRef = useRef(3);
  const gameRef = useRef<GameState | null>(null);
  const resultRef = useRef<MatchResult | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef(0);

  const showToast = useCallback((message: string, tone: "info" | "error" = "info") => {
    const id = ++toastSeqRef.current;
    setToast({ id, message, tone });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 2600);
  }, []);

  useEffect(() => {
    let mounted = true;
    hasSavedGame()
      .then((value) => {
        if (mounted) setHasSave(value);
      })
      .catch(() => {
        if (mounted) setHasSave(false);
      });
    return () => {
      mounted = false;
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const commitResult = useCallback((next: MatchResult) => {
    resultRef.current = next;
    setResult(next);
    setAiThinking(false);
  }, []);

  const applyMove = useCallback(
    (col: number, fromAI = false) => {
      const current = gameRef.current;
      if (!current || resultRef.current) return;
      const index = current.current_player_index;
      const player = current.players[index];
      if (player.is_computer !== fromAI) return;
      if (!isValidMove(current.board, col)) return;

      const board = cloneBoard(current.board);
      const row = dropPiece(board, col, player.symbol);
      if (row === null) return;

      const winningCells = checkWinner(board, row, col, player.symbol);
      const draw = !winningCells && isFull(board);
      const next: GameState = {
        ...current,
        board,
        current_player_index: winningCells || draw ? index : 1 - index,
      };
      gameRef.current = next;
      setGame(next);
      setLastMove({ row, col });

      if (winningCells) {
        commitResult({
          kind: "win",
          symbol: player.symbol,
          cells: winningCells,
          reason: "connect",
        });
      } else if (draw) {
        commitResult({ kind: "draw", cells: [] });
      }
    },
    [commitResult],
  );
  const applyMoveRef = useRef(applyMove);
  applyMoveRef.current = applyMove;

  const setActiveColumn = useCallback((col: number, source: SelectionSource) => {
    const current = gameRef.current;
    if (!current || col < 0 || col >= current.cols) return;
    activeColRef.current = col;
    setActiveCol(col);
    setSelectionSource(source);
  }, []);

  const openGame = useCallback((mode: GameMode, settings?: readonly (AiSettings | undefined)[]) => {
    const fresh = createGame(mode, undefined, undefined, settings);
    gameRef.current = fresh;
    resultRef.current = null;
    setGame(fresh);
    setResult(null);
    setLastMove(null);
    setAiThinking(false);
    setActiveColumn(Math.floor(fresh.cols / 2), "pointer");
    setScreen("playing");
  }, [setActiveColumn]);

  const handleSave = useCallback(
    async (silent = false) => {
      const current = gameRef.current;
      if (!current) return false;
      try {
        await writeSavedGame(serializeGame(current));
        setHasSave(true);
        if (!silent) showToast("Game saved");
        return true;
      } catch (error) {
        if (!silent) {
          showToast(error instanceof Error ? error.message : "Could not save the game.", "error");
        }
        return false;
      }
    },
    [showToast],
  );

  const handleMenu = useCallback(async () => {
    const current = gameRef.current;
    const snapshot = current && !resultRef.current ? serializeGame(current) : null;
    setLoadingSave(Boolean(snapshot));
    gameRef.current = null;
    resultRef.current = null;
    setGame(null);
    setResult(null);
    setAiThinking(false);
    setLastMove(null);
    setScreen("menu");
    if (snapshot) {
      try {
        await writeSavedGame(snapshot);
        setHasSave(true);
      } catch {
        showToast("Could not save the game.", "error");
      } finally {
        setLoadingSave(false);
      }
    }
  }, [showToast]);

  const handleLoad = useCallback(async () => {
    setLoadingSave(true);
    try {
      const raw = await readSavedGame();
      if (!raw) {
        setHasSave(false);
        showToast("No saved game found.", "error");
        return;
      }
      const loaded = parseSave(raw);
      gameRef.current = loaded;
      resultRef.current = null;
      setGame(loaded);
      setResult(null);
      setLastMove(null);
      setAiThinking(false);
      setActiveColumn(Math.floor(loaded.cols / 2), "pointer");
      setScreen("playing");
      if (isFull(loaded.board)) {
        commitResult({ kind: "draw", cells: [] });
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not load the saved game.", "error");
    } finally {
      setLoadingSave(false);
    }
  }, [commitResult, setActiveColumn, showToast]);

  const handleRestart = useCallback(() => {
    const players = gameRef.current?.players ?? [];
    const count = players.filter((player) => player.is_computer).length;
    const mode = count === 2 ? "ai-vs-ai" : count === 1 ? "computer" : "two-player";
    openGame(mode, players.map((player) => player.ai));
  }, [openGame]);

  const timerActive = screen === "playing" && game !== null && result === null;

  useEffect(() => {
    if (!timerActive) return;
    let last = performance.now();
    const interval = window.setInterval(() => {
      const current = gameRef.current;
      if (!current || resultRef.current) return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.5);
      last = now;
      const index = current.current_player_index;
      const nextTime = Math.max(0, current.players[index].time_left - dt);

      if (nextTime <= 0) {
        if (current.players[index].time_left > 0) {
          const players = current.players.map((player, i) =>
            i === index ? { ...player, time_left: 0 } : player,
          );
          const next = { ...current, players };
          gameRef.current = next;
          setGame(next);
        }
        const winner = current.players[1 - index];
        commitResult({
          kind: "win",
          symbol: winner.symbol,
          cells: [],
          reason: "timeout",
        });
        return;
      }

      const players = current.players.map((player, i) =>
        i === index ? { ...player, time_left: nextTime } : player,
      );
      const next = { ...current, players };
      gameRef.current = next;
      setGame(next);
    }, 100);
    return () => window.clearInterval(interval);
  }, [timerActive, commitResult]);

  const aiBoard = screen === "playing" && game && !result &&
    game.players[game.current_player_index].is_computer ? game.board : null;

  useEffect(() => {
    if (!aiBoard) return;
    const current = gameRef.current;
    if (!current || current.board !== aiBoard || resultRef.current) return;
    const player = current.players[current.current_player_index];
    let worker: Worker | undefined;
    let timer: number | undefined;
    let settled = false;
    const started = performance.now();
    setAiThinking(true);

    const finish = (col: number) => {
      if (settled || gameRef.current?.board !== aiBoard || resultRef.current) return;
      settled = true;
      worker?.terminate();
      if (!isValidMove(aiBoard, col)) {
        showToast("AI search failed. Playing an available column.", "error");
        col = aiBoard[0].findIndex((cell) => cell === " ");
      }
      // Let the preceding disc finish dropping before the next computer move.
      timer = window.setTimeout(() => {
        if (gameRef.current?.board !== aiBoard || resultRef.current) return;
        setAiThinking(false);
        applyMoveRef.current(col, true);
      }, Math.max(0, 400 - (performance.now() - started)));
    };

    try {
      worker = new Worker(new URL("./game/ai.worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = (event: MessageEvent<{ col: number }>) => finish(event.data.col);
      worker.onerror = () => finish(-1);
      worker.onmessageerror = () => finish(-1);
      worker.postMessage({
        rows: current.rows,
        cols: current.cols,
        board: aiBoard,
        symbol: player.symbol,
        settings: player.ai,
      });
    } catch {
      finish(-1);
    }

    return () => {
      settled = true;
      clearTimeout(timer);
      worker?.terminate();
    };
  }, [aiBoard, showToast]);

  const isHumanTurn = Boolean(
    game &&
      !result &&
      !aiThinking &&
      !game.players[game.current_player_index].is_computer,
  );

  const handleDrop = useCallback(
    (col: number) => {
      setActiveColumn(col, "pointer");
      if (!isHumanTurn) return;
      applyMoveRef.current(col, false);
    },
    [isHumanTurn, setActiveColumn],
  );

  useEffect(() => {
    if (screen !== "playing") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const current = gameRef.current;
      if (!current) return;

      if (resultRef.current) {
        if (event.key === "Escape") {
          event.preventDefault();
          void handleMenu();
        }
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        void handleMenu();
        return;
      }
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("button:not(.column-btn), input, select, textarea, a[href]")
      ) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        const delta = event.key === "ArrowLeft" ? -1 : 1;
        const next = Math.min(current.cols - 1, Math.max(0, activeColRef.current + delta));
        setActiveColumn(next, "keyboard");
        return;
      }
      if (event.key === "s" || event.key === "S") {
        event.preventDefault();
        void handleSave();
        return;
      }
      if (isHumanTurn && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        applyMoveRef.current(activeColRef.current, false);
        return;
      }
      if (isHumanTurn && /^[1-9]$/.test(event.key)) {
        const col = Number(event.key) - 1;
        if (col < current.cols) {
          event.preventDefault();
          setActiveColumn(col, "keyboard");
          applyMoveRef.current(col, false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [screen, isHumanTurn, handleMenu, handleSave, setActiveColumn]);

  const computerCount = game?.players.filter((player) => player.is_computer).length ?? 0;

  return (
    <div className="app">
      <div className="ambient" aria-hidden="true">
        <div className="orb orb-a" />
        <div className="orb orb-b" />
        <div className="orb orb-c" />
      </div>

      {toast && (
        <div className={`toast toast-${toast.tone}`} role="status">
          {toast.message}
        </div>
      )}

      {screen === "menu" || !game ? (
        <MenuScreen
          hasSave={hasSave}
          loadingSave={loadingSave}
          onStart={openGame}
          onContinue={() => void handleLoad()}
        />
      ) : (
        <div className="game-screen">
          <header className="topbar">
            <div className="brand">
              <div className="brand-mark" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className="brand-name">
                Connect <span>Four</span>
              </div>
              <div className="mode-pill">{["Local Match", "Vs Computer", "AI vs AI"][computerCount]}</div>
            </div>
            <div className="top-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => void handleSave()}
                disabled={result !== null}
              >
                <SaveIcon width={16} height={16} />
                Save
                <kbd>S</kbd>
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => void handleMenu()}
              >
                <HomeIcon width={16} height={16} />
                Menu
                <kbd>Esc</kbd>
              </button>
            </div>
          </header>

          <main className="game-main">
            <div className="player-slot player-left">
              <PlayerCard
                player={game.players[0]}
                index={0}
                active={!result && game.current_player_index === 0}
                thinking={aiThinking && game.current_player_index === 0}
                result={result}
              />
            </div>

            <Board
              game={game}
              activeCol={activeCol}
              selectionSource={selectionSource}
              onActiveColChange={setActiveColumn}
              onDrop={handleDrop}
              isHumanTurn={isHumanTurn}
              lastMove={lastMove}
              result={result}
            />

            <div className="player-slot player-right">
              <PlayerCard
                player={game.players[1]}
                index={1}
                active={!result && game.current_player_index === 1}
                thinking={aiThinking && game.current_player_index === 1}
                result={result}
              />
            </div>
          </main>

          <footer className="hintbar">
            <span>
              <kbd>←</kbd>
              <kbd>→</kbd> choose column
            </span>
            <span>
              <kbd>Enter</kbd> drop disc
            </span>
            <span>
              <kbd>1</kbd>–<kbd>{Math.min(game.cols, 9)}</kbd> quick drop
            </span>
            <span>
              <kbd>S</kbd> save game
            </span>
          </footer>

          {result && (
            <GameOverModal
              result={result}
              players={game.players}
              onRestart={handleRestart}
              onMenu={() => void handleMenu()}
            />
          )}
        </div>
      )}
    </div>
  );
}
