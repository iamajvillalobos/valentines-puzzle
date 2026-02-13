import { useState, useCallback, useEffect, useRef } from "react";
import { Analytics } from "@vercel/analytics/react";
import { PhotoUpload } from "./components/PhotoUpload";
import { PuzzleBoard } from "./components/PuzzleBoard";
import { CompletionModal } from "./components/CompletionModal";
import { Confetti } from "./components/Confetti";
import { usePuzzle } from "./hooks/usePuzzle";
import { sliceImageFromUrl } from "./utils/imageSlice";

function App() {
  const [tileImages, setTileImages] = useState<string[]>([]);
  const [fullImageUrl, setFullImageUrl] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isChallenge, setIsChallenge] = useState(false);
  const [challengeLoading, setChallengeLoading] = useState(false);
  const { state, shuffle, moveTile, solve } = usePuzzle();
  const hasShownModal = useRef(false);

  const handleImageReady = useCallback(
    (tiles: string[], fullUrl: string) => {
      setTileImages(tiles);
      setFullImageUrl(fullUrl);
      shuffle();
    },
    [shuffle]
  );

  const handlePlayAgain = useCallback(() => {
    setShowModal(false);
    hasShownModal.current = false;
    shuffle();
  }, [shuffle]);

  const handleCloseModal = useCallback(() => {
    setShowModal(false);
  }, []);

  // Auto-load puzzle from ?p= URL param
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const puzzleId = params.get("p");
    if (!puzzleId) return;

    // Strip ?p= from URL
    window.history.replaceState({}, "", window.location.pathname);

    setChallengeLoading(true);
    setIsChallenge(true);

    (async () => {
      try {
        const res = await fetch(`/api/puzzle?id=${encodeURIComponent(puzzleId)}`);
        if (!res.ok) throw new Error("Puzzle not found");
        const { url } = await res.json();

        const { tiles, fullImageUrl } = await sliceImageFromUrl(url);
        setTileImages(tiles);
        setFullImageUrl(fullImageUrl);
        shuffle();
      } catch (err) {
        console.error("Failed to load puzzle:", err);
        setIsChallenge(false);
      } finally {
        setChallengeLoading(false);
      }
    })();
  }, [shuffle]);

  // Dev shortcut: Ctrl+Shift+S to auto-solve
  useEffect(() => {
    if (import.meta.env.DEV) {
      const handler = (e: KeyboardEvent) => {
        if (e.ctrlKey && e.shiftKey && e.key === "S") {
          e.preventDefault();
          solve();
        }
      };
      window.addEventListener("keydown", handler);
      return () => window.removeEventListener("keydown", handler);
    }
  }, [solve]);

  // Show completion modal after a brief delay when solved
  useEffect(() => {
    if (state.isSolved && !hasShownModal.current) {
      hasShownModal.current = true;
      const timer = setTimeout(() => setShowModal(true), 600);
      return () => clearTimeout(timer);
    }
  }, [state.isSolved]);

  const hasImage = tileImages.length > 0;

  return (
    <>
      <header className="app-header">
        <h1 className="app-title">
          {isChallenge ? "Someone made you a puzzle!" : "A Puzzle for You"}
        </h1>
        <p className="app-subtitle">piece it together</p>
      </header>

      {challengeLoading && (
        <div className="challenge-loading fade-in">
          <p className="upload-loading-text">Loading your puzzle...</p>
        </div>
      )}

      {!hasImage && !challengeLoading && (
        <PhotoUpload onImageReady={handleImageReady} />
      )}

      {hasImage && state.isStarted && (
        <PuzzleBoard
          tiles={state.tiles}
          tileImages={tileImages}
          moves={state.moves}
          onTileClick={moveTile}
          onShuffle={shuffle}
          fullImageUrl={fullImageUrl}
        />
      )}

      {state.isSolved && <Confetti />}

      {showModal && (
        <CompletionModal
          fullImageUrl={fullImageUrl}
          moves={state.moves}
          tileImages={tileImages}
          tiles={state.tiles}
          onPlayAgain={handlePlayAgain}
          onClose={handleCloseModal}
        />
      )}

      <footer className="sponsors">
        <p className="sponsors-label">Made with love, supported by</p>
        <div className="sponsors-logos">
          <a href="https://arqen.dev/" target="_blank" rel="noopener noreferrer" className="sponsor-link">
            <img src="/arqen.png" alt="Arqen" className="sponsor-logo" />
          </a>
          <a href="https://bruskoffee.com/" target="_blank" rel="noopener noreferrer" className="sponsor-link">
            <img src="/bruskoffee.png" alt="Bruskoffee" className="sponsor-logo" />
          </a>
          <a href="https://keeptrack.ph" target="_blank" rel="noopener noreferrer" className="sponsor-link">
            <img src="/keeptrack.png" alt="KeepTrack" className="sponsor-logo" />
          </a>
          <a href="https://timekeep.ph" target="_blank" rel="noopener noreferrer" className="sponsor-link">
            <img src="/timekeep.svg" alt="Timekeep" className="sponsor-logo" />
          </a>
        </div>
      </footer>
      <Analytics />
    </>
  );
}

export default App;
