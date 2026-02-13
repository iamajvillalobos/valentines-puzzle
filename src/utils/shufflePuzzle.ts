/**
 * Generate a solvable shuffled permutation of [0..8] where 8 represents the empty tile.
 */
export function generateShuffledTiles(): number[] {
  const tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8];

  // Fisher-Yates shuffle
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  // Ensure solvability: for a 3x3 puzzle, the number of inversions
  // (excluding the blank) must be even for the puzzle to be solvable.
  if (!isSolvable(tiles)) {
    // Swap two non-empty tiles to fix parity
    const nonEmpty = tiles.filter((t) => t !== 8);
    const idx1 = tiles.indexOf(nonEmpty[0]);
    const idx2 = tiles.indexOf(nonEmpty[1]);
    [tiles[idx1], tiles[idx2]] = [tiles[idx2], tiles[idx1]];
  }

  // Reject already-solved state
  if (isSolved(tiles)) {
    return generateShuffledTiles();
  }

  return tiles;
}

function countInversions(tiles: number[]): number {
  let inversions = 0;
  const withoutEmpty = tiles.filter((t) => t !== 8);
  for (let i = 0; i < withoutEmpty.length; i++) {
    for (let j = i + 1; j < withoutEmpty.length; j++) {
      if (withoutEmpty[i] > withoutEmpty[j]) {
        inversions++;
      }
    }
  }
  return inversions;
}

function isSolvable(tiles: number[]): boolean {
  return countInversions(tiles) % 2 === 0;
}

function isSolved(tiles: number[]): boolean {
  return tiles.every((tile, index) => tile === index);
}
