import {
  type ComponentRef,
  type ReactNode,
  type RefObject,
  useEffectEvent,
  useLayoutEffect,
  useState,
} from "react";
import type { View as RNView } from "react-native";
import { TooltipPanel } from "../containers/TooltipPanel";
import {
  type TooltipPlacement,
  tooltipPlacementFor,
} from "../containers/tooltipPlacement";
import type { MarkReadingOutputProps } from "./markReading";

interface PanelAnchor {
  /** A new object for each mark: the panel finds its place again when it changes. */
  ref: RefObject<ComponentRef<typeof RNView> | null>;
  placement: TooltipPlacement;
}

type MarkReadingPanelProps = NonNullable<MarkReadingOutputProps["panel"]> & {
  text: string;
};

function MarkReadingPanel({
  text,
  marks,
  readKey,
  getReadMark,
  onClose,
  onPointerEnter,
  onPointerLeave,
}: MarkReadingPanelProps): ReactNode {
  const [anchor, setAnchor] = useState<PanelAnchor>();

  const readAnchor = useEffectEvent((): PanelAnchor | undefined => {
    const mark = getReadMark();
    return (
      mark && {
        ref: { current: mark as unknown as ComponentRef<typeof RNView> },
        placement: tooltipPlacementFor(mark, "top"),
      }
    );
  });
  const getMark = useEffectEvent(getReadMark);
  // A change of the data moves the mark read too: the panel follows it for as long
  // as the marks are in transition.
  useLayoutEffect(() => {
    const row = getMark()?.parentElement;
    let frame: number | undefined;
    const follow = (): void => {
      setAnchor(readAnchor());
      const isMoving = row
        ?.getAnimations({ subtree: true })
        .some(({ playState }) => playState === "running");
      if (isMoving) frame = requestAnimationFrame(follow);
    };
    follow();
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [marks, readKey]);

  if (!anchor) return null;
  return (
    <TooltipPanel
      open
      content={text}
      placement={anchor.placement}
      anchorRef={anchor.ref}
      onClose={onClose}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    />
  );
}

/** One panel for the whole chart, beside the mark read. */
export function MarkReadingOutput({
  text,
  panel,
}: MarkReadingOutputProps): ReactNode {
  if (text === undefined || !panel) return null;
  return <MarkReadingPanel {...panel} text={text} />;
}
