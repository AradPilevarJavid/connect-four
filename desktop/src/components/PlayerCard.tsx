import { DEFAULT_AI } from "../game/search";
import { STARTING_TIME } from "../game/engine";
import type { MatchResult, PlayerState } from "../game/types";

interface PlayerCardProps {
  player: PlayerState;
  index: number;
  active: boolean;
  thinking: boolean;
  result: MatchResult | null;
}

function formatTime(seconds: number) {
  const total = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function PlayerCard({
  player,
  index,
  active,
  thinking,
  result,
}: PlayerCardProps) {
  const ai = player.ai ?? DEFAULT_AI;
  const isWinner = result?.kind === "win" && result.symbol === player.symbol;
  const percent = Math.max(0, Math.min(100, (player.time_left / STARTING_TIME) * 100));
  const lowTime = player.time_left <= 10;
  const status = isWinner
    ? "Winner"
    : active
      ? thinking
        ? "Thinking..."
        : player.is_computer
          ? "Computing move"
          : "Your turn"
      : "Standing by";

  return (
    <aside
      className={`player-card player-${index + 1} ${player.symbol}${active ? " active" : ""}${
        isWinner ? " is-winner" : ""
      }`}
      data-testid={`player-card-${index}`}
    >
      <div className="player-head">
        <div className="player-avatar" aria-hidden="true">
          <div className={`disc disc-${player.symbol}`} />
        </div>
        <div className="player-meta">
          <div className="player-name-row">
            <span className="player-name" data-testid={`player-name-${index}`}>
              {player.name}
            </span>
            <span className={`symbol-chip symbol-${player.symbol}`}>{player.symbol}</span>
          </div>
          <div className="player-role">
            {player.is_computer ? (
              <>
                <span className="ai-chip">AI</span>
                {ai.algorithm === "mcts" ? "MCTS" : "Minimax"} · {ai.difficulty}
              </>
            ) : (
              "Human player"
            )}
          </div>
        </div>
      </div>

      <div className="player-status" aria-live="polite">
        <span className="status-dot" />
        {status}
      </div>

      <div className="timer-row">
        <span className="timer-label">Time remaining</span>
        <span
          className={`timer-value${lowTime && active ? " low" : ""}`}
          data-testid={`timer-${index}`}
        >
          {formatTime(player.time_left)}
        </span>
      </div>
      <div className="timer-track">
        <div className="timer-fill" style={{ width: `${percent}%` }} />
      </div>
    </aside>
  );
}
