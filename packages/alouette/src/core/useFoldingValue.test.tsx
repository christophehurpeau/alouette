import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { ComponentType, ReactNode } from "react";
import { ReducedMotionContext } from "./ReducedMotionContext.ts";
import { useFoldingValue } from "./useFoldingValue.ts";

interface HookProps {
  value: string | null;
}

function useFolding({ value }: HookProps) {
  return useFoldingValue(value, 250);
}

function renderFolding(
  value: string | null,
  wrapper?: ComponentType<{ children: ReactNode }>,
) {
  const initialProps: HookProps = { value };
  return renderHook(useFolding, { initialProps, wrapper });
}

function ReducedMotion({ children }: { children: ReactNode }): ReactNode {
  return <ReducedMotionContext value>{children}</ReducedMotionContext>;
}

describe("useFoldingValue", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("keeps a cleared value while it leaves", () => {
    const { result, rerender } = renderFolding(null);
    expect(result.current).toEqual({ shown: null, phase: "idle" });

    rerender({ value: "a" });
    expect(result.current).toEqual({ shown: "a", phase: "entering" });

    rerender({ value: null });
    expect(result.current).toEqual({ shown: "a", phase: "leaving" });

    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(result.current).toEqual({ shown: null, phase: "idle" });
  });

  it("does not enter a value there from the mount, nor one replacing it", () => {
    const { result, rerender } = renderFolding("a");
    expect(result.current.phase).toBe("present");

    rerender({ value: "b" });
    expect(result.current).toEqual({ shown: "b", phase: "present" });
  });

  it("enters a value set again while the previous one leaves", () => {
    const { result, rerender } = renderFolding("a");
    rerender({ value: null });
    rerender({ value: "b" });
    act(() => {
      vi.advanceTimersByTime(250);
    });

    expect(result.current).toEqual({ shown: "b", phase: "entering" });
  });

  it("drops a cleared value at once under reduced motion", () => {
    const { result, rerender } = renderFolding("a", ReducedMotion);
    rerender({ value: null });

    expect(result.current).toEqual({ shown: null, phase: "idle" });
  });
});
