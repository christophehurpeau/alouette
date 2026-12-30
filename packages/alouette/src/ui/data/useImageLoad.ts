import { useCallback, useState } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import { type FoldingPhase, useFoldingValue } from "../../core/useFoldingValue";

export type ImageLoadStatus = "failed" | "loaded" | "loading";

interface ImageLoadResult {
  src: number | string;
  status: "failed" | "loaded";
  wasReady: boolean;
}

export interface ImageLoad {
  /** `loading` without a `src`: having none is for the caller to handle. */
  status: ImageLoadStatus;
  /** What is left of the skeleton: it fades over the picture, then is gone. */
  skeletonPhase: FoldingPhase;
  onLoad: () => void;
  onError: () => void;
  /** Loaded before the first paint: there was no skeleton to fade. */
  onReady: () => void;
}

/**
 * The state of a picture being loaded, for the `src` it is about: another one
 * starts over from the skeleton.
 */
export function useImageLoad(src: number | string | null): ImageLoad {
  const [result, setResult] = useState<ImageLoadResult>();
  const [previousSrc, setPreviousSrc] = useState(src);
  if (src !== previousSrc) {
    setPreviousSrc(src);
    // The same one coming back is loaded, or tried, again.
    setResult(undefined);
  }
  const current = result?.src === src ? result : undefined;
  const { phase } = useFoldingValue(
    current ? null : src,
    animationDurationsMs.fade,
  );

  const settle = useCallback(
    (status: ImageLoadResult["status"], wasReady: boolean) => {
      if (src === null) return;
      // The first one wins: a ready picture still fires its `load`.
      setResult((previous) =>
        previous?.src === src ? previous : { src, status, wasReady },
      );
    },
    [src],
  );

  return {
    status: current?.status ?? "loading",
    skeletonPhase: current?.wasReady ? "idle" : phase,
    onLoad: useCallback(() => {
      settle("loaded", false);
    }, [settle]),
    onError: useCallback(() => {
      settle("failed", false);
    }, [settle]),
    onReady: useCallback(() => {
      settle("loaded", true);
    }, [settle]),
  };
}
