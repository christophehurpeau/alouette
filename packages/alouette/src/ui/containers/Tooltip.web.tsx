import {
  type ComponentRef,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import type { View as RNView } from "react-native";
import type { TooltipProps } from "./Tooltip";
import { TooltipPanel } from "./TooltipPanel";
import type { TooltipTriggerProps } from "./mergeTooltipTriggerProps";
import { type TooltipPlacement, tooltipPlacementFor } from "./tooltipPlacement";
import { useHoverEnd } from "./useHoverEnd";

function subscribeNever(): () => void {
  return () => {};
}

// The description is portaled into `body`, which the server cannot render:
// it is added once hydrated.
function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}

export function Tooltip({
  content,
  describes = true,
  side = "top",
  render,
}: TooltipProps): ReactNode {
  const descriptionId = useId();
  const isClient = useIsClient();
  const anchorRef = useRef<HTMLElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [placement, setPlacement] = useState<TooltipPlacement>({
    side: "top",
    align: "start",
  });
  const endHover = useCallback(() => {
    setHovered(false);
  }, []);
  const hoverEnd = useHoverEnd(endHover);

  const close = useCallback(() => {
    hoverEnd.cancel();
    setHovered(false);
    setFocused(false);
  }, [hoverEnd]);

  function anchorTo(trigger: HTMLElement): void {
    hoverEnd.cancel();
    anchorRef.current = trigger;
    setPlacement(tooltipPlacementFor(trigger, side));
  }

  // The handlers sit on the trigger itself rather than on a wrapper: no box
  // added to the layout, and React does not route to them the events of a
  // portal the trigger's parent renders (a `Menu`'s panel). react-native-web
  // hands the DOM event through, hence the casts.
  const triggerProps: TooltipTriggerProps = content
    ? {
        "aria-describedby": describes ? descriptionId : undefined,
        onPointerEnter: (event) => {
          const { pointerType, currentTarget } =
            event as unknown as PointerEvent<HTMLElement>;
          // A tap fires enter and leave around itself: the panel would flash.
          if (pointerType === "touch") return;
          anchorTo(currentTarget);
          setHovered(true);
        },
        onPointerLeave: hoverEnd.schedule,
        onFocus: (event) => {
          const { currentTarget } = event as unknown as FocusEvent<HTMLElement>;
          // A click leaves the focus behind: only the keyboard focus shows it.
          if (!currentTarget.matches(":focus-visible")) return;
          anchorTo(currentTarget);
          setFocused(true);
        },
        onBlur: () => {
          setFocused(false);
        },
      }
    : {};

  return (
    <>
      {render(triggerProps)}
      {/* Always in the DOM so the description resolves while the panel is
          closed; `hidden` still counts for `aria-describedby`. In `body`, so
          the trigger's parent keeps its children as they were. */}
      {content && describes && isClient
        ? createPortal(
            <span hidden id={descriptionId}>
              {content}
            </span>,
            document.body,
          )
        : null}
      {content ? (
        <TooltipPanel
          open={hovered || focused}
          content={content}
          placement={placement}
          anchorRef={anchorRef as RefObject<ComponentRef<typeof RNView> | null>}
          onClose={close}
          onPointerEnter={hoverEnd.cancel}
          onPointerLeave={hoverEnd.schedule}
        />
      ) : null}
    </>
  );
}
