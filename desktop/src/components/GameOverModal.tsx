import { useLayoutEffect, useRef } from "react";
import type { MatchResult, PlayerState } from "../game/types";
import { HomeIcon, RestartIcon, SparkIcon, TrophyIcon } from "./Icons";

interface GameOverModalProps {
  result: MatchResult;
  players: PlayerState[];
  onRestart: () => void;
  onMenu: () => void;
}

export default function GameOverModal({
  result,
  players,
  onRestart,
  onMenu,
}: GameOverModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  const isDraw = result.kind === "draw";
  const winner = !isDraw
    ? players.find((player) => player.symbol === result.symbol) ?? players[0]
    : null;
  const loser = !isDraw ? players.find((player) => player !== winner) ?? players[1] : null;

  const eyebrow = isDraw
    ? "Board full"
    : result.reason === "timeout"
      ? "Time's up"
      : "Victory";
  const title = isDraw
    ? "It's a draw."
    : winner?.name === "You"
      ? "You win!"
      : `${winner?.name ?? "Player"} wins!`;
  const subtitle = isDraw
    ? "Both players filled every slot. Nobody connected four."
    : result.reason === "timeout"
      ? `${loser?.name ?? "The other player"} ran out of time.`
      : "Four in a row — a beautifully timed finish.";

  return (
    <dialog className="modal-backdrop" ref={dialogRef} aria-label={title}
      onCancel={(event) => { event.preventDefault(); onMenu(); }}>
      <div className="modal-card">
        <div className={`modal-emblem${winner ? ` disc-${winner.symbol}` : " draw"}`}>
          {isDraw ? <SparkIcon width={30} height={30} /> : <TrophyIcon width={30} height={30} />}
        </div>
        <div className="modal-eyebrow">{eyebrow}</div>
        <h2 className="modal-title">{title}</h2>
        <p className="modal-subtitle">{subtitle}</p>

        <div className="modal-actions">
          <button type="button" className="btn btn-primary" data-testid="play-again" onClick={onRestart}>
            <RestartIcon width={17} height={17} />
            Play Again
          </button>
          <button type="button" className="btn btn-ghost" onClick={onMenu}>
            <HomeIcon width={17} height={17} />
            Main Menu
          </button>
        </div>
      </div>
    </dialog>
  );
}
