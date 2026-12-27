import { useEffect, useState } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";

const restProgress = 1;
const startDelayMs = 100;
const stepIntervalMs = 500;

const random = (): number => Math.ceil(Math.random() * 100) / 100;

/**
 * Advances toward 100 in decreasing increments so the bar appears to slow
 * down as it approaches completion, without ever reaching it on its own
 * (e.g. ~20% at 100ms, ~40% at 1s, ~60% at 2s, ~80% at 3s).
 */
function nextSimulatedProgress(progress: number): number {
  if (progress < 60) return progress + random() * 10 + 5;
  if (progress < 70) return progress + random() * 10 + 3;
  if (progress < 80) return progress + random() + 5;
  if (progress < 90) return progress + random() + 1;
  if (progress < 95) return progress + 0.1;
  return progress;
}

export function useSimulatedProgress(loading: boolean): {
  progress: number;
  hidden: boolean;
} {
  const [progress, setProgress] = useState(restProgress);
  const [hidden, setHidden] = useState(!loading);

  useEffect(() => {
    if (!loading) return undefined;

    setHidden(false);
    const startTimer = setTimeout(() => {
      setProgress(20);
    }, startDelayMs);
    const stepTimer = setInterval(() => {
      setProgress(nextSimulatedProgress);
    }, stepIntervalMs);

    return () => {
      clearTimeout(startTimer);
      clearInterval(stepTimer);
    };
  }, [loading]);

  useEffect(() => {
    if (loading) return undefined;

    // A bar mounted at rest has nothing to complete. Otherwise it fills, fades
    // out once filled, and is reset only once invisible: resetting it sooner
    // would shrink it back during the fade. Under reduced motion the tokens
    // are zero in CSS, so the bar jumps to full, holds, and disappears.
    setProgress((current) => (current === restProgress ? restProgress : 100));
    const fadeTimer = setTimeout(() => {
      setHidden(true);
    }, animationDurationsMs.progress);
    const resetTimer = setTimeout(() => {
      setProgress(restProgress);
    }, animationDurationsMs.progress + animationDurationsMs.fade);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(resetTimer);
    };
  }, [loading]);

  return { progress, hidden };
}
