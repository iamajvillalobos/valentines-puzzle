import { useEffect, useCallback } from "react";
import { ShareButton } from "./ShareButton";
import { SendPuzzleButton } from "./SendPuzzleButton";

interface CompletionModalProps {
  fullImageUrl: string;
  moves: number;
  tileImages: string[];
  tiles: number[];
  onPlayAgain: () => void;
  onClose: () => void;
}

export function CompletionModal({
  fullImageUrl,
  moves,
  tileImages,
  tiles,
  onPlayAgain,
  onClose,
}: CompletionModalProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Puzzle completed"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <img
          className="modal-image"
          src={fullImageUrl}
          alt="Your completed puzzle"
        />
        <h2 className="modal-heading">You did it.</h2>
        <p className="modal-moves">
          Solved in {moves} {moves === 1 ? "move" : "moves"}
        </p>
        <hr className="modal-divider" />
        <div className="modal-share">
          <ShareButton fullImageUrl={fullImageUrl} moves={moves} />
        </div>
        <div className="modal-share">
          <SendPuzzleButton
            tileImages={tileImages}
            tiles={tiles}
            fullImageUrl={fullImageUrl}
          />
        </div>
        <div className="modal-actions">
          <button className="btn btn--filled" onClick={onPlayAgain}>
            Play Again
          </button>
          <button className="btn btn--ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
