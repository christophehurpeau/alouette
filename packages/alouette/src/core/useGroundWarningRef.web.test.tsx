import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import type { ComponentRef, ReactNode, Ref } from "react";
import { StrictMode, createRef } from "react";
import type { View as RNView } from "react-native";
import type { GroundWarningKind } from "./useGroundWarningRef.ts";
import { useGroundWarningRef } from "./useGroundWarningRef.web.ts";

type ViewElement = ComponentRef<typeof RNView>;

interface ProbeProps {
  viewRef: Ref<ViewElement>;
  kind?: GroundWarningKind;
  atRest?: boolean;
}

function Probe({ viewRef, kind, atRest }: ProbeProps): ReactNode {
  const ref = useGroundWarningRef(viewRef, kind, atRest);
  return <div ref={ref as unknown as Ref<HTMLDivElement>} />;
}

afterEach(() => {
  cleanup();
});

describe.each<GroundWarningKind | undefined>([undefined, "tonalPressable"])(
  "useGroundWarningRef with the kind %s",
  (kind) => {
    it("sets an object ref, then clears it", () => {
      const ref = createRef<ViewElement>();
      const { container, unmount } = render(
        <Probe viewRef={ref} kind={kind} />,
      );
      expect(ref.current).toBe(container.firstChild);

      unmount();
      expect(ref.current).toBeNull();
    });

    it("passes null to a callback without a cleanup", () => {
      const ref = vi.fn<(node: ViewElement | null) => void>();
      const { container, unmount } = render(
        <Probe viewRef={ref} kind={kind} />,
      );
      const element = container.firstChild;

      unmount();
      expect(ref.mock.calls.map(([node]) => node)).toEqual([element, null]);
    });

    it("runs the cleanup of a callback instead of passing it null", () => {
      const refCleanup = vi.fn<() => void>();
      const ref = vi.fn<(node: ViewElement | null) => () => void>(
        () => refCleanup,
      );
      const { unmount } = render(<Probe viewRef={ref} kind={kind} />);
      expect(refCleanup).not.toHaveBeenCalled();

      unmount();
      expect(ref).toHaveBeenCalledOnce();
      expect(refCleanup).toHaveBeenCalledOnce();
    });
  },
);

it("keeps the ref attached when the state to check comes and goes", () => {
  const ref = vi.fn<(node: ViewElement | null) => void>();
  const { rerender } = render(
    <Probe atRest viewRef={ref} kind="tonalPressable" />,
  );
  rerender(<Probe atRest={false} viewRef={ref} kind="tonalPressable" />);
  rerender(<Probe atRest viewRef={ref} kind="tonalPressable" />);

  expect(ref).toHaveBeenCalledOnce();
});

function DissolvingProbe(): ReactNode {
  const ref = useGroundWarningRef(undefined, "tonalPressable");
  return (
    <div style={{ backgroundColor: "rgb(1, 2, 3)", backgroundImage: "none" }}>
      <div
        ref={ref as unknown as Ref<HTMLDivElement>}
        style={{ backgroundColor: "rgb(1, 2, 3)" }}
      />
    </div>
  );
}

it("warns once under StrictMode, which runs the check twice", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  // Absent from happy-dom, where the check is skipped without it.
  const getAnimations = vi.fn<() => Animation[]>(() => []);
  Object.assign(document, { getAnimations });

  render(<DissolvingProbe />, { wrapper: StrictMode });

  // The check ran up to its report, and not again.
  expect(getAnimations).toHaveBeenCalledOnce();
  expect(warn).toHaveBeenCalledOnce();
  warn.mockRestore();
  Reflect.deleteProperty(document, "getAnimations");
});
