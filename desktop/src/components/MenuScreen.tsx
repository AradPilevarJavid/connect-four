import { useState } from "react";
import { DEFAULT_AI } from "../game/search";
import type { AiSettings, GameMode } from "../game/types";
import { CpuIcon, FolderIcon, SparkIcon, UsersIcon } from "./Icons";

interface MenuScreenProps {
  hasSave: boolean;
  loadingSave: boolean;
  onStart: (mode: GameMode, settings?: readonly AiSettings[]) => void;
  onContinue: () => void;
}

export default function MenuScreen({
  hasSave,
  loadingSave,
  onStart,
  onContinue,
}: MenuScreenProps) {
  const [first, setFirst] = useState<AiSettings>({ algorithm: "mcts", difficulty: "normal" });
  const [second, setSecond] = useState<AiSettings>(DEFAULT_AI);
  return (
    <div className="menu-screen">
      <div className="menu-card">
        <div className="menu-eyebrow">
          <SparkIcon width={14} height={14} />
          Classic strategy, reimagined
        </div>
        <h1 className="menu-title">
          Connect <span className="grad">Four</span>
        </h1>
        <p className="menu-subtitle">
          Drop your discs. Shape the board. Line up four before your opponent sees it coming.
        </p>

        <div className="menu-modes">
          <button
            type="button"
            className="mode-card"
            data-testid="mode-two-player"
            disabled={loadingSave}
            onClick={() => onStart("two-player")}
          >
            <span className="mode-icon mode-icon-coral">
              <UsersIcon width={22} height={22} />
            </span>
            <span className="mode-copy">
              <strong>Two Players</strong>
              <small>Local hot-seat match</small>
            </span>
          </button>

          <button
            type="button"
            className="mode-card"
            data-testid="mode-computer"
            disabled={loadingSave}
            onClick={() => onStart("computer", [first, second])}
          >
            <span className="mode-icon mode-icon-cyan">
              <CpuIcon width={22} height={22} />
            </span>
            <span className="mode-copy">
              <strong>Play vs Computer</strong>
              <small>Human vs computer 2</small>
            </span>
          </button>
          <button
            type="button"
            className="mode-card"
            data-testid="mode-ai-vs-ai"
            disabled={loadingSave}
            onClick={() => onStart("ai-vs-ai", [first, second])}
          >
            <span className="mode-icon mode-icon-cyan">
              <CpuIcon width={22} height={22} />
            </span>
            <span className="mode-copy">
              <strong>AI vs AI</strong>
              <small>Computer 1 vs computer 2</small>
            </span>
          </button>
        </div>

        <details className="ai-settings">
          <summary>AI settings</summary>
          <div className="ai-settings-grid">
            <AiControls label="Computer 1" value={first} onChange={setFirst} disabled={loadingSave} />
            <AiControls label="Computer 2" value={second} onChange={setSecond} disabled={loadingSave} />
          </div>
        </details>

        <button
          type="button"
          className="continue-btn"
          data-testid="continue-game"
          disabled={!hasSave || loadingSave}
          onClick={onContinue}
        >
          <FolderIcon width={18} height={18} />
          {loadingSave ? "Loading saved game..." : "Continue Saved Game"}
          {!hasSave && <span className="continue-hint">No saved game yet</span>}
        </button>

        <div className="menu-footer">
          <span>
            <span className="footer-dot" /> 7 × 6 board
          </span>
          <span>
            <span className="footer-dot" /> 100 seconds each
          </span>
          <span>
            <span className="footer-dot" /> Four in a row wins
          </span>
        </div>
      </div>
    </div>
  );
}


function AiControls({ label, value, onChange, disabled }: {
  label: string;
  value: AiSettings;
  onChange: (value: AiSettings) => void;
  disabled: boolean;
}) {
  return (
    <fieldset disabled={disabled}>
      <legend>{label}</legend>
      <label>
        Algorithm
        <span className="ai-select">
          <select value={value.algorithm} onChange={(event) =>
            onChange({ ...value, algorithm: event.target.value as AiSettings["algorithm"] })}>
            <option value="minimax">Minimax</option>
            <option value="mcts">Monte Carlo Tree Search</option>
          </select>
        </span>
      </label>
      <label>
        Difficulty
        <span className="ai-select">
          <select value={value.difficulty} onChange={(event) =>
            onChange({ ...value, difficulty: event.target.value as AiSettings["difficulty"] })}>
            <option value="easy">Easy</option>
            <option value="normal">Normal</option>
            <option value="hard">Hard</option>
          </select>
        </span>
      </label>
    </fieldset>
  );
}
