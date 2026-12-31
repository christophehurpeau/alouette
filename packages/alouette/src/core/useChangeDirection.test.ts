import { expect, it } from "vitest";
import { renderHook } from "@testing-library/react";
import { useChangeDirection } from "./useChangeDirection.ts";

const renderDirection = (
  initialProps: number,
): ReturnType<typeof renderHook<string, number>> =>
  renderHook((value: number) => useChangeDirection(value), { initialProps });

it("stands still on mount, then follows the value", () => {
  const { result, rerender } = renderDirection(1);
  expect(result.current).toBe("none");
  rerender(2);
  expect(result.current).toBe("increase");
  rerender(1);
  expect(result.current).toBe("decrease");
});

it("renders NaN from the mount", () => {
  const { result, rerender } = renderDirection(Number.NaN);
  expect(result.current).toBe("none");
  rerender(Number.NaN);
  expect(result.current).toBe("none");
});

it("has no direction to or from NaN", () => {
  const { result, rerender } = renderDirection(1);
  rerender(2);
  rerender(Number.NaN);
  expect(result.current).toBe("none");
  rerender(3);
  expect(result.current).toBe("none");
  rerender(4);
  expect(result.current).toBe("increase");
});
