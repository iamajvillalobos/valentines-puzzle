import { useState, useCallback } from "react";

interface SendPuzzleButtonProps {
  tileImages: string[];
  tiles: number[];
  fullImageUrl: string;
}

type SendState = "idle" | "uploading" | "ready";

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

function CopyIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg
      width="14"
      height="14"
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

export function SendPuzzleButton({
  fullImageUrl,
}: SendPuzzleButtonProps) {
  const [state, setState] = useState<SendState>("idle");
  const [puzzleLink, setPuzzleLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const canShare = typeof navigator.share === "function";

  const handleSend = useCallback(async () => {
    if (state === "ready") {
      // Toggle off — dismiss the link display
      setState("idle");
      setPuzzleLink(null);
      setCopied(false);
      return;
    }

    setState("uploading");

    try {
      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: fullImageUrl }),
      });

      if (!uploadRes.ok) throw new Error("Upload failed");
      const { id } = await uploadRes.json();

      const link = `https://hearts.arqen.dev?p=${id}`;
      setPuzzleLink(link);
      setState("ready");
    } catch {
      setState("idle");
    }
  }, [fullImageUrl, state]);

  const handleCopy = useCallback(async () => {
    if (!puzzleLink) return;
    try {
      await navigator.clipboard.writeText(puzzleLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may fail in some contexts
    }
  }, [puzzleLink]);

  const handleShare = useCallback(async () => {
    if (!puzzleLink) return;
    try {
      await navigator.share({
        title: "Valentine's Puzzle Challenge",
        text: "Can you solve this puzzle?",
        url: puzzleLink,
      });
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
    }
  }, [puzzleLink]);

  const buttonLabel =
    state === "uploading"
      ? "Creating link..."
      : state === "ready"
        ? "Send Puzzle"
        : "Send Puzzle";

  return (
    <div className="send-puzzle-container">
      <button
        className="btn btn--send"
        onClick={handleSend}
        disabled={state === "uploading"}
      >
        <SendIcon />
        {buttonLabel}
      </button>

      {state === "ready" && puzzleLink && (
        <div className="send-link-box">
          <div className="send-link-text">{puzzleLink.replace("https://", "")}</div>
          <div className="send-link-actions">
            <button className="btn btn--outline send-link-btn" onClick={handleCopy}>
              <CopyIcon />
              {copied ? "Copied!" : "Copy"}
            </button>
            {canShare && (
              <button className="btn btn--outline send-link-btn" onClick={handleShare}>
                <ShareIcon />
                Share
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
