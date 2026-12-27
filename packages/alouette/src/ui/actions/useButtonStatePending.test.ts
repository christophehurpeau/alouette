import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import type { ButtonState } from "./ButtonStateOverlay.tsx";
import {
  successPressGuardDurationMs,
  useButtonStatePending,
} from "./useButtonStatePending.ts";

interface HookProps {
  state: ButtonState | undefined;
}

function renderPending(state: ButtonState | undefined) {
  return renderHook((props: HookProps) => useButtonStatePending(props.state), {
    initialProps: { state },
  });
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("ignores presses for as long as the action runs", () => {
  const { result } = renderPending("loading");
  act(() => {
    vi.advanceTimersByTime(successPressGuardDurationMs * 10);
  });
  expect(result.current).toBe(true);
});

it("takes presses at rest and on a failure", () => {
  const { result, rerender } = renderPending(undefined);
  expect(result.current).toBe(false);
  rerender({ state: "failed" });
  expect(result.current).toBe(false);
});

it("ignores presses just after each success, then takes them", () => {
  const { result, rerender } = renderPending("loading");
  for (let press = 0; press < 2; press += 1) {
    rerender({ state: "success" });
    act(() => {
      vi.advanceTimersByTime(successPressGuardDurationMs - 1);
    });
    expect(result.current).toBe(true);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe(false);
    rerender({ state: "loading" });
    expect(result.current).toBe(true);
  }
});
