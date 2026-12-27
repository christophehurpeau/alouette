import {
  type ComponentRef,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { View as RNView } from "react-native";
import { tabStopSelector } from "../../core/tabStopSelector";
import { tv } from "../../core/tv";
import { TextAncestorContext } from "../primitives/TextAncestorContext";
import type { HoverCardProps } from "./HoverCard";
import { Popover } from "./Popover";
import { hoverCardDelaysMs } from "./hoverCardDelaysMs";
import type { TooltipTriggerProps } from "./mergeTooltipTriggerProps";
import { type PanelPlacement, panelPlacementFor } from "./panelPlacement";

// Matches the card's `max-w-[320px]`.
const cardMaxWidth = 320;
// Kept free between the card and the edge of the viewport, its margin included.
const cardGutter = 12;

// A trigger in a sentence puts the card inside its `Text` for react-native-web,
// which does not export the context to reset: its texts then inherit their font
// from here rather than starting from its own defaults, restated here.
const hoverCardVariants = tv({
  base: "surface-popover flex max-w-[320px] flex-col whitespace-pre-wrap p-m text-[14px] leading-[normal]",
  variants: {
    side: {
      top: "mb-xxs",
      bottom: "mt-xxs",
      left: "mr-xxs",
      right: "ml-xxs",
    },
  },
});

// One card at a time, across the page.
let closeOpenCard: (() => void) | undefined;

function tabStopsIn(card: HTMLElement): HTMLElement[] {
  return [...card.querySelectorAll<HTMLElement>(tabStopSelector)].filter(
    (element) => element.getClientRects().length > 0,
  );
}

function contains(element: HTMLElement | null, target: unknown): boolean {
  return target instanceof Node && element?.contains(target) === true;
}

export function HoverCard({
  content,
  side = "top",
  openDelayMs = hoverCardDelaysMs.open,
  closeDelayMs = hoverCardDelaysMs.close,
  render,
}: HoverCardProps): ReactNode {
  const anchorRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const returningFocusRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<PanelPlacement>({
    side: "top",
    align: "start",
  });

  const close = useCallback(() => {
    clearTimeout(timerRef.current);
    hoveredRef.current = false;
    focusedRef.current = false;
    // The card takes the focus with it as it unmounts: it goes back to the
    // trigger, which must not open the card again.
    if (contains(cardRef.current, document.activeElement)) {
      returningFocusRef.current = true;
      anchorRef.current?.focus({ preventScroll: true });
      returningFocusRef.current = false;
    }
    if (closeOpenCard === close) closeOpenCard = undefined;
    setOpen(false);
  }, []);

  // The content is as tall as it is: the side is settled once it is laid out,
  // before the first paint, and kept while the card is open.
  const setCard = useCallback(
    (card: HTMLDivElement) => {
      cardRef.current = card;
      if (anchorRef.current) {
        setPlacement(
          panelPlacementFor(anchorRef.current, side, {
            width: cardMaxWidth,
            height: card.offsetHeight + cardGutter,
          }),
        );
      }
      return () => {
        cardRef.current = null;
      };
    },
    [side],
  );

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current);
      if (closeOpenCard === close) closeOpenCard = undefined;
    };
  }, [close]);

  // The card is at the end of `body`: Tab goes through it as if it followed its
  // trigger.
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent): void => {
      const card = cardRef.current;
      if (event.key !== "Tab" || event.defaultPrevented || !card) return;
      const active = document.activeElement;
      const tabStops = tabStopsIn(card);
      if (contains(anchorRef.current, active)) {
        if (event.shiftKey || !tabStops[0]) return;
        event.preventDefault();
        tabStops[0].focus();
      } else if (event.shiftKey && active === tabStops[0]) {
        event.preventDefault();
        anchorRef.current?.focus();
      } else if (!event.shiftKey && active === tabStops.at(-1)) {
        // Not prevented: the browser goes on from the trigger, which `close`
        // focuses, to what follows it in the page.
        close();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  function openCard(trigger: HTMLElement): void {
    if (closeOpenCard !== close) closeOpenCard?.();
    closeOpenCard = close;
    setPlacement(
      panelPlacementFor(trigger, side, { width: cardMaxWidth, height: 0 }),
    );
    setOpen(true);
  }

  function keepOpen(): void {
    clearTimeout(timerRef.current);
  }

  function enterTrigger(trigger: HTMLElement): void {
    keepOpen();
    anchorRef.current = trigger;
    // Pressed, the trigger leads to what the card previews.
    trigger.addEventListener("click", close, { once: true });
    if (open) return;
    timerRef.current = setTimeout(() => {
      openCard(trigger);
    }, openDelayMs);
  }

  function leave(): void {
    if (hoveredRef.current || focusedRef.current) return;
    clearTimeout(timerRef.current);
    if (open) timerRef.current = setTimeout(close, closeDelayMs);
  }

  // On the trigger itself, without a wrapper, as in `Tooltip`: react-native-web
  // hands the DOM event through, hence the casts.
  const triggerProps: TooltipTriggerProps = content
    ? {
        onPointerEnter: (event) => {
          const { pointerType, currentTarget } =
            event as unknown as PointerEvent<HTMLElement>;
          if (pointerType === "touch") return;
          hoveredRef.current = true;
          enterTrigger(currentTarget);
        },
        onPointerLeave: () => {
          hoveredRef.current = false;
          leave();
        },
        onFocus: (event) => {
          const { currentTarget } = event as unknown as FocusEvent<HTMLElement>;
          if (returningFocusRef.current) return;
          // A click leaves the focus behind: only the keyboard focus counts.
          if (!currentTarget.matches(":focus-visible")) return;
          focusedRef.current = true;
          enterTrigger(currentTarget);
        },
        onBlur: (event) => {
          const { relatedTarget } = event as unknown as FocusEvent<HTMLElement>;
          focusedRef.current = false;
          if (contains(cardRef.current, relatedTarget)) return;
          if (!hoveredRef.current) close();
        },
      }
    : {};

  return (
    <>
      {render(triggerProps)}
      {content ? (
        <TextAncestorContext value={false}>
          <Popover
            open={open}
            side={placement.side}
            align={placement.align}
            width="content"
            anchorRef={
              anchorRef as RefObject<ComponentRef<typeof RNView> | null>
            }
            onClose={close}
          >
            {/* A div rather than a View, which react-native-web lays out inline
                when the trigger is in a text. */}
            <div
              ref={setCard}
              role="presentation"
              className={hoverCardVariants({ side: placement.side })}
              onPointerEnter={() => {
                hoveredRef.current = true;
                keepOpen();
              }}
              onPointerLeave={() => {
                hoveredRef.current = false;
                leave();
              }}
              onFocus={(event) => {
                // A button pressed with the mouse keeps the focus: it does not
                // hold the card open once the pointer has left.
                if (!event.target.matches(":focus-visible")) return;
                focusedRef.current = true;
                keepOpen();
              }}
              onBlur={({ relatedTarget }) => {
                if (contains(cardRef.current, relatedTarget)) return;
                focusedRef.current = false;
                leave();
              }}
            >
              {content}
            </div>
          </Popover>
        </TextAncestorContext>
      ) : null}
    </>
  );
}
