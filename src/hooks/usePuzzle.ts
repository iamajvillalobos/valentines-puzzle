import { useReducer, useCallback } from "react";
import { generateShuffledTiles } from "../utils/shufflePuzzle";

const GRID = 3;
const EMPTY = 8;

interface PuzzleState {
  tiles: number[];
  moves: number;
  isSolved: boolean;
  isStarted: boolean;
}

type PuzzleAction =
  | { type: "SHUFFLE" }
  | { type: "MOVE"; position: number }
  | { type: "RESET" }
  | { type: "SOLVE" };

function getRow(index: number) {
  return Math.floor(index / GRID);
}

function getCol(index: number) {
  return index % GRID;
}

function isAdjacent(a: number, b: number): boolean {
  const rowA = getRow(a);
  const colA = getCol(a);
  const rowB = getRow(b);
  const colB = getCol(b);

  return (
    (rowA === rowB && Math.abs(colA - colB) === 1) ||
    (colA === colB && Math.abs(rowA - rowB) === 1)
  );
}

function checkSolved(tiles: number[]): boolean {
  return tiles.every((tile, index) => tile === index);
}

function puzzleReducer(state: PuzzleState, action: PuzzleAction): PuzzleState {
  switch (action.type) {
    case "SHUFFLE": {
      return {
        tiles: generateShuffledTiles(),
        moves: 0,
        isSolved: false,
        isStarted: true,
      };
    }
    case "MOVE": {
      if (state.isSolved) return state;

      const clickedPos = action.position;
      const emptyPos = state.tiles.indexOf(EMPTY);

      if (!isAdjacent(clickedPos, emptyPos)) return state;

      const newTiles = [...state.tiles];
      [newTiles[clickedPos], newTiles[emptyPos]] = [
        newTiles[emptyPos],
        newTiles[clickedPos],
      ];

      const solved = checkSolved(newTiles);

      return {
        ...state,
        tiles: newTiles,
        moves: state.moves + 1,
        isSolved: solved,
      };
    }
    case "SOLVE": {
      if (!state.isStarted) return state;
      return {
        tiles: [0, 1, 2, 3, 4, 5, 6, 7, 8],
        moves: state.moves || 1,
        isSolved: true,
        isStarted: true,
      };
    }
    case "RESET": {
      return {
        tiles: [0, 1, 2, 3, 4, 5, 6, 7, 8],
        moves: 0,
        isSolved: false,
        isStarted: false,
      };
    }
    default:
      return state;
  }
}

const initialState: PuzzleState = {
  tiles: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  moves: 0,
  isSolved: false,
  isStarted: false,
};

export function usePuzzle() {
  const [state, dispatch] = useReducer(puzzleReducer, initialState);

  const shuffle = useCallback(() => dispatch({ type: "SHUFFLE" }), []);
  const moveTile = useCallback(
    (position: number) => dispatch({ type: "MOVE", position }),
    []
  );
  const reset = useCallback(() => dispatch({ type: "RESET" }), []);
  const solve = useCallback(() => dispatch({ type: "SOLVE" }), []);

  return { state, shuffle, moveTile, reset, solve };
}
