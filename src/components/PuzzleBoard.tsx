import { PuzzleTile } from "./PuzzleTile";
import { SendPuzzleButton } from "./SendPuzzleButton";

interface PuzzleBoardProps {
  tiles: number[];
  tileImages: string[];
  moves: number;
  onTileClick: (position: number) => void;
  onShuffle: () => void;
  fullImageUrl: string;
}

export function PuzzleBoard({
  tiles,
  tileImages,
  moves,
  onTileClick,
  onShuffle,
  fullImageUrl,
}: PuzzleBoardProps) {
  return (
    <div className="puzzle-wrapper fade-in">
      <div className="puzzle-board">
        {tiles.map((tileIndex, position) => (
          <PuzzleTile
            key={tileIndex}
            tileIndex={tileIndex}
            position={position}
            imageUrl={tileImages[tileIndex]}
            onClick={() => onTileClick(position)}
          />
        ))}
      </div>
      <div className="puzzle-controls">
        <span className="move-counter">
          {moves} {moves === 1 ? "move" : "moves"}
        </span>
        <button className="btn btn--outline" onClick={onShuffle}>
          Shuffle
        </button>
        <SendPuzzleButton
          tileImages={tileImages}
          tiles={tiles}
          fullImageUrl={fullImageUrl}
        />
      </div>
    </div>
  );
}
