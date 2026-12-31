import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { writeToClipboard } from "../../core/writeToClipboard.ts";
import { useCopyToClipboard } from "./useCopyToClipboard.ts";
import { settledDisplayDurationMs } from "./usePressAsync.ts";

vi.mock("../../core/writeToClipboard.ts", () => ({
  writeToClipboard: vi.fn(async (text: Promise<string> | string) => {
    await text;
  }),
}));

const labels = { copiedLabel: "Copied", failedLabel: "Copy failed" };

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("confirms a text at hand without loading, then returns to rest", async () => {
  const states: unknown[] = [];
  const { result } = renderHook(() => {
    const copy = useCopyToClipboard({ value: "alouette", ...labels });
    states.push(copy.state);
    return copy;
  });
  await act(async () => {
    result.current.copy();
    await vi.advanceTimersByTimeAsync(0);
  });
  expect(writeToClipboard).toHaveBeenLastCalledWith("alouette");
  expect(result.current.state).toBe("success");
  expect(result.current.announcement).toBe("Copied");
  expect(states).not.toContain("loading");

  await act(() => vi.advanceTimersByTime(settledDisplayDurationMs));
  expect(result.current.state).toBeUndefined();
  expect(result.current.announcement).toBe("");
});

it("loads while a value is fetched", async () => {
  const { result } = renderHook(() =>
    useCopyToClipboard({
      value: () =>
        new Promise((resolve) => {
          setTimeout(() => {
            resolve("alouette");
          }, 300);
        }),
      ...labels,
    }),
  );
  await act(async () => {
    result.current.copy();
    await vi.advanceTimersByTimeAsync(100);
  });
  expect(result.current.state).toBe("loading");
  await act(() => vi.advanceTimersByTimeAsync(300));
  expect(result.current.state).toBe("success");
});

it("hands a failure to onCopyError, a value that throws included", async () => {
  const error = new Error("The link has expired");
  const onCopyError = vi.fn();
  const { result } = renderHook(() =>
    useCopyToClipboard({
      value: () => {
        throw error;
      },
      onCopyError,
      ...labels,
    }),
  );
  await act(async () => {
    result.current.copy();
    await vi.advanceTimersByTimeAsync(0);
  });
  expect(onCopyError).toHaveBeenCalledWith(error);
  expect(result.current.state).toBe("failed");
  expect(result.current.announcement).toBe("Copy failed");
});

it("leaves a failure unhandled without onCopyError", async () => {
  vi.useRealTimers();
  const error = new Error("Denied");
  vi.mocked(writeToClipboard).mockRejectedValueOnce(error);
  // Vitest's own listeners would fail the run.
  const listeners = process.listeners("unhandledRejection");
  const onUnhandledRejection = vi.fn();
  process.removeAllListeners("unhandledRejection");
  process.on("unhandledRejection", onUnhandledRejection);
  try {
    const { result } = renderHook(() =>
      useCopyToClipboard({ value: "alouette", ...labels }),
    );
    await act(async () => {
      result.current.copy();
      await vi.waitFor(() => {
        expect(onUnhandledRejection).toHaveBeenCalled();
      });
    });
    expect(onUnhandledRejection.mock.calls[0]?.[0]).toBe(error);
    expect(result.current.state).toBe("failed");
  } finally {
    process.removeAllListeners("unhandledRejection");
    for (const listener of listeners) {
      process.on("unhandledRejection", listener);
    }
  }
});
