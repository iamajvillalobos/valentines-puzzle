import { useEffect } from "react";
import confetti from "canvas-confetti";

const COLORS = ["#C4767A", "#E8B4B8", "#B8956A", "#FDF6F0", "#4A1A2E"];

const heartPath =
  "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

const heartShape = confetti.shapeFromPath({ path: heartPath });

export function fireConfetti() {
  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if (prefersReduced) return;

  const defaults = {
    spread: 60,
    ticks: 100,
    gravity: 0.8,
    decay: 0.94,
    startVelocity: 20,
    colors: COLORS,
    shapes: [heartShape, "circle"] as confetti.Shape[],
    scalar: 1.2,
  };

  // Three staggered bursts
  confetti({
    ...defaults,
    particleCount: 25,
    origin: { x: 0.3, y: 0.6 },
  });

  setTimeout(() => {
    confetti({
      ...defaults,
      particleCount: 30,
      origin: { x: 0.5, y: 0.5 },
    });
  }, 400);

  setTimeout(() => {
    confetti({
      ...defaults,
      particleCount: 20,
      origin: { x: 0.7, y: 0.6 },
    });
  }, 800);
}

/**
 * Component wrapper that fires confetti on mount.
 */
export function Confetti() {
  useEffect(() => {
    fireConfetti();
  }, []);

  return null;
}
