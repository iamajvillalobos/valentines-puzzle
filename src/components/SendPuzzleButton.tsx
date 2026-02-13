import { useState, useCallback } from "react";
import { generateChallengeImage } from "../utils/generateChallengeImage";

interface SendPuzzleButtonProps {
  tileImages: string[];
  tiles: number[];
  fullImageUrl: string;
}

type SendState = "idle" | "uploading" | "shared" | "copied";

function SendIcon() {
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
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}

export function SendPuzzleButton({
  tileImages,
  tiles,
  fullImageUrl,
}: SendPuzzleButtonProps) {
  const [state, setState] = useState<SendState>("idle");

  const handleSend = useCallback(async () => {
    setState("uploading");

    try {
      // Upload the full image to get a puzzle ID
      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: fullImageUrl }),
      });

      if (!uploadRes.ok) throw new Error("Upload failed");
      const { id } = await uploadRes.json();

      // Generate challenge image
      const challengeBlob = await generateChallengeImage(tileImages, tiles);
      const challengeFile = new File([challengeBlob], "valentine-puzzle-challenge.png", {
        type: "image/png",
      });

      const puzzleLink = `https://hearts.arqen.dev?p=${id}`;

      // Try native share (mobile)
      if (
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [challengeFile] })
      ) {
        try {
          await navigator.share({
            files: [challengeFile],
            title: "Valentine's Puzzle Challenge",
            text: `Can you solve this puzzle? ${puzzleLink}`,
          });
          setState("shared");
        } catch (err) {
          if (err instanceof Error && err.name === "AbortError") {
            setState("idle");
            return;
          }
          throw err;
        }
      } else {
        // Desktop fallback: download image + copy link
        const url = URL.createObjectURL(challengeBlob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "valentine-puzzle-challenge.png";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        await navigator.clipboard.writeText(puzzleLink).catch(() => {
          // Clipboard may fail in some contexts, that's okay
        });
        setState("copied");
      }

      setTimeout(() => setState("idle"), 3000);
    } catch {
      setState("idle");
    }
  }, [fullImageUrl, tileImages, tiles]);

  const label =
    state === "uploading"
      ? "Creating link..."
      : state === "shared"
        ? "Sent!"
        : state === "copied"
          ? "Link copied!"
          : "Send Puzzle";

  return (
    <button
      className="btn btn--send"
      onClick={handleSend}
      disabled={state === "uploading"}
    >
      <SendIcon />
      {label}
    </button>
  );
}
