# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- **Dev server:** `bun run dev` (Vite HMR)
- **Build:** `bun run build` (runs `tsc -b && vite build`)
- **Lint:** `bun run lint` (ESLint)
- **Preview production build:** `bun run preview`
- **Dev shortcut:** Ctrl+Shift+S auto-solves the puzzle (dev mode only)

## Architecture

Valentine's-themed 3x3 sliding puzzle app. User uploads a photo, it gets sliced into tiles, and they solve the puzzle by sliding tiles into the empty space.

**Stack:** React 19, TypeScript, Vite 7, canvas-confetti. No router, no state library — single-page app with `useReducer` for puzzle state.

**Flow:** PhotoUpload → image sliced via canvas (`imageSlice.ts`) → `usePuzzle` hook manages tile state via reducer → PuzzleBoard renders tiles → on solve: Confetti fires + CompletionModal shows with ShareButton.

### Key modules

- `src/hooks/usePuzzle.ts` — Puzzle state machine (useReducer). Actions: SHUFFLE, MOVE, SOLVE, RESET. Tile positions are a flat `number[]` where index = grid position and value = tile ID. Tile 8 is the empty space.
- `src/utils/imageSlice.ts` — Center-crops uploaded image to square (max 900px), slices into 9 tile data URLs using canvas.
- `src/utils/shufflePuzzle.ts` — Fisher-Yates shuffle with solvability check (even inversions) and solved-state rejection.
- `src/utils/generateShareImage.ts` — Generates a 1080x1350 share image via canvas with the completed photo, move count, and branding. Uses Playfair Display and DM Sans fonts.
- `src/components/ShareButton.tsx` — Uses Web Share API on mobile, falls back to download on desktop.

### Styling

All styles in `src/index.css`. Fonts loaded via Google Fonts in `index.html` (Playfair Display + DM Sans). Color palette: warm cream (#fdf6f0), rose (#c4767a), burgundy (#4a1a2e), gold (#b8956a). Respects `prefers-reduced-motion` for confetti.

## Deployment

Deployed to Vercel. Sponsor logos served from `/public/`.
