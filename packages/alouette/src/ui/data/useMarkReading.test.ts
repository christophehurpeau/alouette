import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { AccessibilityInfo, Platform } from "react-native";
import type {
  MarkReading,
  ReadableMark,
  UseMarkReadingParams,
} from "./markReading.ts";
// The native one: vitest resolves no `.web.ts` here.
import { useMarkReading } from "./useMarkReading.ts";

const marks: ReadableMark[] = [
  { key: "a", text: "A, 1" },
  { key: "b", text: "B, 2" },
  { key: "c", text: "C, 3" },
];

interface Point {
  x: number;
  y: number;
}

/** What the hook reads of an event of react-native. */
function eventOf(nativeEvent: object): never {
  const event = { nativeEvent };
  return event as never;
}

function touchAt({ x, y }: Point): never {
  return eventOf({ locationX: x, pageX: x, pageY: y });
}

function renderReading({
  startOn,
}: Pick<UseMarkReadingParams, "startOn"> = {}) {
  const hook = renderHook(
    (props: { marks: ReadableMark[] }): MarkReading =>
      useMarkReading({ "aria-label": "Chart", marks: props.marks, startOn }),
    { initialProps: { marks } },
  );
  // Each mark is 20px wide.
  for (const index of marks.keys()) {
    hook.result.current
      .getMarkProps(index)
      .onLayout?.(
        eventOf({ layout: { x: index * 20, y: 0, width: 20, height: 28 } }),
      );
  }
  const gesture = (...points: Point[]): void => {
    const first = points[0]!;
    const last = points.at(-1)!;
    act(() => {
      hook.result.current.surfaceProps.onResponderGrant?.(touchAt(first));
    });
    for (const point of points.slice(1)) {
      act(() => {
        hook.result.current.surfaceProps.onResponderMove?.(touchAt(point));
      });
    }
    act(() => {
      hook.result.current.surfaceProps.onResponderRelease?.(touchAt(last));
    });
  };
  const step = (actionName: string): void => {
    act(() => {
      hook.result.current.surfaceProps.onAccessibilityAction?.(
        eventOf({ actionName }),
      );
    });
  };
  const readText = (): string | undefined =>
    hook.result.current.outputProps.text;
  return { ...hook, gesture, step, readText };
}

describe("useMarkReading on native", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("starts on the first mark", () => {
    const { result } = renderReading();
    expect(result.current.readIndex).toBe(0);
    expect(result.current.surfaceProps["aria-valuetext"]).toBe("A, 1");
  });

  it("starts on the last mark when asked, and again once the mark read is gone", () => {
    const { result, rerender, gesture, readText } = renderReading({
      startOn: "last",
    });
    expect(result.current.readIndex).toBe(2);
    expect(readText()).toBe("C, 3");
    gesture({ x: 5, y: 5 });
    expect(readText()).toBe("A, 1");
    rerender({ marks: marks.slice(1) });
    expect(readText()).toBe("C, 3");
  });

  it("gives a mark the same listener at each render", () => {
    const { result, rerender } = renderReading();
    const { onLayout } = result.current.getMarkProps(1);
    rerender({ marks: [...marks] });
    expect(result.current.getMarkProps(1).onLayout).toBe(onLayout);
  });

  it("reads the mark tapped, and the one slid to", () => {
    const { gesture, readText } = renderReading();
    gesture({ x: 50, y: 5 });
    expect(readText()).toBe("C, 3");
    gesture({ x: 50, y: 5 }, { x: 30, y: 7 });
    expect(readText()).toBe("B, 2");
  });

  it("reads nothing in a vertical scroll, and gives it up", () => {
    const { result, gesture, readText } = renderReading();
    gesture({ x: 50, y: 5 }, { x: 48, y: 40 });
    expect(readText()).toBe("A, 1");
    expect(
      result.current.surfaceProps.onResponderTerminationRequest?.(eventOf({})),
    ).toBe(true);
  });

  it("moves with the actions of a screen reader, without wrapping", () => {
    const { step, readText } = renderReading();
    step("decrement");
    expect(readText()).toBe("A, 1");
    step("increment");
    expect(readText()).toBe("B, 2");
  });

  it("announces the mark on Android", () => {
    const announce = vi
      .spyOn(AccessibilityInfo, "announceForAccessibility")
      .mockImplementation(() => {});
    vi.spyOn(Platform, "OS", "get").mockReturnValue("android");
    const { step } = renderReading();
    step("increment");
    expect(announce).toHaveBeenCalledWith("B, 2");
  });

  it("follows the mark read when the data changes", () => {
    const { result, rerender, gesture, readText } = renderReading();
    gesture({ x: 50, y: 5 });
    rerender({ marks: marks.toReversed() });
    expect(result.current.readIndex).toBe(0);
    expect(readText()).toBe("C, 3");
    rerender({ marks: marks.slice(0, 2) });
    expect(readText()).toBe("A, 1");
  });
});
