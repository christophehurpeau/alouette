import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useDelayedBusy } from "./useDelayedBusy.ts";

interface HookProps {
  loading: boolean;
  delayMs?: number;
}

function useBusy({ loading, delayMs = 200 }: HookProps): boolean {
  return useDelayedBusy(loading, { delayMs, minDurationMs: 500 });
}

function renderBusy(initialProps: HookProps) {
  return renderHook(useBusy, { initialProps });
}

function advance(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe("useDelayedBusy", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("never turns busy for a load shorter than the delay", () => {
    const { result, rerender } = renderBusy({ loading: true });
    advance(199);
    expect(result.current).toBe(false);

    rerender({ loading: false });
    advance(1000);
    expect(result.current).toBe(false);
  });

  it("starts the delay over for each load", () => {
    const { result, rerender } = renderBusy({ loading: true });
    advance(150);
    rerender({ loading: false });
    rerender({ loading: true });
    advance(150);
    expect(result.current).toBe(false);
    advance(50);
    expect(result.current).toBe(true);
  });

  it("stays busy for the minimum duration", () => {
    const { result, rerender } = renderBusy({ loading: true });
    advance(200);
    expect(result.current).toBe(true);

    advance(100);
    rerender({ loading: false });
    advance(399);
    expect(result.current).toBe(true);
    advance(1);
    expect(result.current).toBe(false);
  });

  it("ends at once a load longer than the minimum duration", () => {
    const { result, rerender } = renderBusy({ loading: true });
    advance(200);
    advance(1800);
    rerender({ loading: false });
    advance(0);
    expect(result.current).toBe(false);
  });

  it("stays busy through a load started during the minimum duration", () => {
    const { result, rerender } = renderBusy({ loading: true });
    advance(200);
    rerender({ loading: false });
    advance(300);
    rerender({ loading: true });
    advance(1000);
    expect(result.current).toBe(true);
  });

  it("is busy from the first render without a delay", () => {
    const { result } = renderBusy({ loading: true, delayMs: 0 });
    expect(result.current).toBe(true);
  });
});
