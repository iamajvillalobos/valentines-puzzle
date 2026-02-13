interface PuzzleTileProps {
  tileIndex: number;
  position: number;
  imageUrl: string;
  onClick: () => void;
}

const GRID = 3;
const EMPTY = 8;

export function PuzzleTile({
  tileIndex,
  position,
  imageUrl,
  onClick,
}: PuzzleTileProps) {
  const row = Math.floor(position / GRID);
  const col = position % GRID;
  const isEmpty = tileIndex === EMPTY;

  return (
    <button
      className={`puzzle-tile ${isEmpty ? "puzzle-tile--empty" : ""}`}
      style={{
        transform: `translate(${col * 100}%, ${row * 100}%)`,
        backgroundImage: isEmpty ? "none" : `url(${imageUrl})`,
      }}
      onClick={onClick}
      disabled={isEmpty}
      aria-label={
        isEmpty ? "Empty space" : `Tile ${tileIndex + 1}, click to move`
      }
    />
  );
}
