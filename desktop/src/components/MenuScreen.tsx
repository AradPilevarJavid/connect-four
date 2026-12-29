import type { GameMode } from "../game/types";
import { CpuIcon, FolderIcon, SparkIcon, UsersIcon } from "./Icons";

interface MenuScreenProps {
  hasSave: boolean;
  loadingSave: boolean;
  onStart: (mode: GameMode) => void;
  onContinue: () => void;
}

export default function MenuScreen({
  hasSave,
  loadingSave,
  onStart,
  onContinue,
}: MenuScreenProps) {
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
            onClick={() => onStart("computer")}
          >
            <span className="mode-icon mode-icon-cyan">
              <CpuIcon width={22} height={22} />
            </span>
            <span className="mode-copy">
              <strong>Play vs Computer</strong>
              <small>Minimax AI with alpha-beta</small>
            </span>
          </button>
        </div>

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
