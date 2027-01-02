import {
  type ComponentRef,
  type Ref,
  useCallback,
  useEffect,
  useRef,
} from "react";
import type { View as RNView } from "react-native";
import {
  findOwnAnimations,
  findRaisedPanel,
  findSharedGround,
  findSurroundingAnimations,
  hasLayerBetween,
  isLowered,
} from "./elementGround";
import type { GroundWarningKind } from "./useGroundWarningRef";

export type { GroundWarningKind } from "./useGroundWarningRef";

interface GroundMistake {
  message: string;
  /** The ancestor the element must not stand on. */
  behind: HTMLElement;
}

const sharedGroundMessages: Record<
  Exclude<GroundWarningKind, "loweredPanel">,
  (ground: string) => string
> = {
  segmentedTrack: (ground) =>
    `A segmented control stands on the ground of its own track (${ground}), so the track dissolves into it. Put it on the screen or on a surface, not on a lowered ground.`,
  selectedRow: (ground) =>
    `The selected row of a SidebarNav is painted with the ground behind it (${ground}), so only its shadow marks it. Put the SidebarNav on a lowered ground (bg-lowered).`,
  tonalPressable: (ground) =>
    `A tonal pressable rests on its own ground (${ground}), so it dissolves into the surface behind it. On an accented surface pass accent="neutral"; on a neutral one pass an accent (accent="brand"), or use variant="soft" or variant="filled".`,
};

function findMistake(
  element: HTMLElement,
  kind: GroundWarningKind,
): GroundMistake | undefined {
  if (kind === "loweredPanel") {
    const behind = isLowered(element) ? findRaisedPanel(element) : undefined;
    return (
      behind && {
        message:
          'A lowered panel is inside a raised one. Keep lowered for the screen ground; in a raised surface use surface-flat, or variant="flat" on a CodeBlock.',
        behind,
      }
    );
  }
  const shared = findSharedGround(element);
  return (
    shared && {
      message: sharedGroundMessages[kind](shared.ground),
      behind: shared.behind,
    }
  );
}

// Once per element, which only ever has one kind: StrictMode runs the check
// twice as it mounts.
const reportedElements = new WeakSet<HTMLElement>();

/**
 * The grounds are read again once the transition of the element is over (a
 * pressable just enabled still has its disabled ground) and, for a mistake, the
 * entrance of what it is in. What costs more than reading the grounds is done
 * for a mistake only.
 */
function warnOnceSettled(
  element: HTMLElement,
  kind: GroundWarningKind,
): (() => void) | undefined {
  // The DOM of a unit test (jsdom, happy-dom) paints nothing to compare.
  if (!("getAnimations" in document)) return undefined;
  let cancelled = false;
  const check = (): void => {
    if (cancelled || reportedElements.has(element)) return;
    const mistake = findMistake(element, kind);
    const animations = mistake
      ? findSurroundingAnimations(element)
      : findOwnAnimations(element);
    if (animations.length > 0) {
      // One that is cancelled rejects: the check then waits for the others.
      Promise.all(animations.map((animation) => animation.finished)).then(
        check,
        check,
      );
      return;
    }
    if (
      mistake &&
      element.checkVisibility({
        opacityProperty: true,
        visibilityProperty: true,
      }) &&
      !hasLayerBetween(element, mistake.behind)
    ) {
      reportedElements.add(element);
      console.warn(`[Alouette] ${mistake.message}`);
    }
  };
  check();
  return () => {
    cancelled = true;
  };
}

type ViewRef = Ref<ComponentRef<typeof RNView>> | undefined;

function useWarningRef(
  ref: ViewRef,
  kind: GroundWarningKind | undefined,
  atRest = true,
): ViewRef {
  const elementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (kind === undefined || !atRest || !elementRef.current) return undefined;
    return warnOnceSettled(elementRef.current, kind);
  }, [kind, atRest]);

  const warningRef = useCallback(
    (node: ComponentRef<typeof RNView> | null) => {
      elementRef.current = node as unknown as HTMLElement | null;
      if (typeof ref !== "function") {
        if (ref) ref.current = node;
        return undefined;
      }
      const cleanup = ref(node);
      // React calls the cleanup a callback returns instead of passing it null.
      if (typeof cleanup !== "function") return undefined;
      return () => {
        elementRef.current = null;
        cleanup();
      };
    },
    [ref],
  );

  return kind === undefined ? ref : warningRef;
}

/**
 * Forwards `ref`, and warns outside production when the element stands on a
 * ground its material does not show on: a `tonal` pressable, a segmented track
 * or a selected row painted with the color behind it, a lowered panel inside a
 * raised one.
 *
 * Without a `kind` there is nothing to check, and `ref` is returned as is. A
 * state the check does not apply to (a pressable disabled, a row not selected)
 * is `atRest: false` instead: the check runs when it is over, without detaching
 * and re-attaching the caller's ref, which a change of `kind` does.
 */
export const useGroundWarningRef: typeof useWarningRef =
  process.env.NODE_ENV === "production" ? (ref) => ref : useWarningRef;
