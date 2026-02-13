import { useState, useCallback, useEffect, useRef } from "react";
import { PhotoUpload } from "./components/PhotoUpload";
import { PuzzleBoard } from "./components/PuzzleBoard";
import { CompletionModal } from "./components/CompletionModal";
import { Confetti } from "./components/Confetti";
import { usePuzzle } from "./hooks/usePuzzle";

function App() {
  const [tileImages, setTileImages] = useState<string[]>([]);
  const [fullImageUrl, setFullImageUrl] = useState("");
  const [showModal, setShowModal] = useState(false);
  const { state, shuffle, moveTile } = usePuzzle();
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
        <h1 className="app-title">A Puzzle for You</h1>
        <p className="app-subtitle">piece it together</p>
      </header>

      {!hasImage && <PhotoUpload onImageReady={handleImageReady} />}

      {hasImage && state.isStarted && (
        <PuzzleBoard
          tiles={state.tiles}
          tileImages={tileImages}
          moves={state.moves}
          onTileClick={moveTile}
          onShuffle={shuffle}
        />
      )}

      {state.isSolved && <Confetti />}

      {showModal && (
        <CompletionModal
          fullImageUrl={fullImageUrl}
          moves={state.moves}
          onPlayAgain={handlePlayAgain}
          onClose={handleCloseModal}
        />
      )}
    </>
  );
}

export default App;
