import { useState, useCallback } from "react";
import { generateShareImage } from "../utils/generateShareImage";

interface ShareButtonProps {
  fullImageUrl: string;
  moves: number;
}

type ShareState = "idle" | "generating" | "shared" | "downloaded";

function ShareIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <polyline points="16 6 12 2 8 6" />
      <line x1="12" y1="2" x2="12" y2="15" />
    </svg>
  );
}

export function ShareButton({ fullImageUrl, moves }: ShareButtonProps) {
  const [state, setState] = useState<ShareState>("idle");

  const handleShare = useCallback(async () => {
    setState("generating");

    try {
      const blob = await generateShareImage(fullImageUrl, moves);
      const file = new File([blob], "valentine-puzzle.png", {
        type: "image/png",
      });

      // Try native share (mobile)
      if (
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            files: [file],
            title: "Valentine's Puzzle",
            text: `I solved the puzzle in ${moves} ${moves === 1 ? "move" : "moves"}!`,
          });
          setState("shared");
        } catch (err) {
          // User dismissed the share sheet
          if (err instanceof Error && err.name === "AbortError") {
            setState("idle");
            return;
          }
          throw err;
        }
      } else {
        // Desktop fallback: download
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "valentine-puzzle.png";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setState("downloaded");
      }

      // Reset after 2s
      setTimeout(() => setState("idle"), 2000);
    } catch {
      setState("idle");
    }
  }, [fullImageUrl, moves]);

  const label =
    state === "generating"
      ? "Creating image…"
      : state === "shared"
        ? "Shared!"
        : state === "downloaded"
          ? "Downloaded!"
          : "Share";

  return (
    <button
      className="btn btn--share"
      onClick={handleShare}
      disabled={state === "generating"}
    >
      <ShareIcon />
      {label}
    </button>
  );
}
