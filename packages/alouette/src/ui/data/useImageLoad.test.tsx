import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { animationDurationsMs } from "../../animationDurationsMs.ts";
import { useImageLoad } from "./useImageLoad.ts";

interface HookProps {
  src: string | null;
}

function renderImageLoad(src: string | null) {
  const initialProps: HookProps = { src };
  return renderHook((props: HookProps) => useImageLoad(props.src), {
    initialProps,
  });
}

describe("useImageLoad", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("fades the skeleton out once loaded", () => {
    const { result } = renderImageLoad("a");
    expect(result.current.status).toBe("loading");

    act(() => {
      result.current.onLoad();
    });
    expect(result.current.status).toBe("loaded");
    expect(result.current.skeletonPhase).toBe("leaving");

    act(() => {
      vi.advanceTimersByTime(animationDurationsMs.fade);
    });
    expect(result.current.skeletonPhase).toBe("idle");
  });

  it("has nothing to fade for a picture ready at the mount, whose load event still comes", () => {
    const { result } = renderImageLoad("a");
    act(() => {
      result.current.onReady();
    });
    act(() => {
      result.current.onLoad();
    });

    expect(result.current.status).toBe("loaded");
    expect(result.current.skeletonPhase).toBe("idle");
  });

  it("starts over with another src", () => {
    const { result, rerender } = renderImageLoad("a");
    act(() => {
      result.current.onLoad();
    });
    rerender({ src: "b" });

    expect(result.current.status).toBe("loading");
  });

  it("tries again a src that failed, removed then set back", () => {
    const { result, rerender } = renderImageLoad("a");
    act(() => {
      result.current.onError();
    });
    expect(result.current.status).toBe("failed");

    rerender({ src: null });
    rerender({ src: "a" });
    expect(result.current.status).toBe("loading");
  });
});
