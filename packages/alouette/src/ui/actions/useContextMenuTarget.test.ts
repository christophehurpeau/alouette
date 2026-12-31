import { afterEach, expect, it, vi } from "vitest";
import { cleanup, renderHook } from "@testing-library/react";
import type { ComponentRef, RefObject } from "react";
import type { GestureResponderEvent, View } from "react-native";
import {
  type ContextMenuTargetParams,
  useContextMenuTarget,
} from "./useContextMenuTarget.ts";

afterEach(cleanup);

const onOpen = vi.fn();

function renderTarget(disabled = false): ContextMenuTargetParams {
  return renderHook(() =>
    useContextMenuTarget({
      disabled,
      focusReturnRef: { current: null },
      onOpen,
    }),
  ).result.current;
}

function longPressAt(
  { onLongPress }: ContextMenuTargetParams,
  pageX: number,
  pageY: number,
): void {
  onLongPress?.({
    nativeEvent: { pageX, pageY },
    currentTarget: null,
  } as unknown as GestureResponderEvent);
}

it("opens at the press in the window, from a root away from its origin", () => {
  const params = renderTarget();
  (params.ref as RefObject<unknown>).current = {
    measure: (callback) => {
      callback(0, 0, 200, 60, 16, 100);
    },
    measureInWindow: (callback) => {
      callback(26, 164, 200, 60);
    },
  } satisfies Pick<ComponentRef<typeof View>, "measure" | "measureInWindow">;
  longPressAt(params, 50, 120);
  expect(onOpen).toHaveBeenLastCalledWith({
    left: 60,
    top: 184,
    right: 60,
    bottom: 184,
  });
});

it("opens at the press as reported when the target takes no ref", () => {
  longPressAt(renderTarget(), 50, 120);
  expect(onOpen).toHaveBeenLastCalledWith({
    left: 50,
    top: 120,
    right: 50,
    bottom: 120,
  });
});

it("leaves a disabled target its own long press", () => {
  expect(renderTarget(true)).toEqual({});
});
