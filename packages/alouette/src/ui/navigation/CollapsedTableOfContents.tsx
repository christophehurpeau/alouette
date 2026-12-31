import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  PointerEvent as NativePointerEvent,
  View as RNView,
} from "react-native";
import { tv } from "../../core/tv";
import { PressableBox } from "../actions/PressableBox";
import { Box } from "../containers/Box";
import { Popover } from "../containers/Popover";
import { usePopoverAvailableHeight } from "../containers/PopoverAvailableHeight";
import { View } from "../primitives/View";
import {
  TableOfContentsContextProvider,
  type TableOfContentsContextValue,
} from "./TableOfContentsContext";
import { TableOfContentsList } from "./TableOfContentsList";
import { usePanelFocus } from "./usePanelFocus";
import type { SectionPress } from "./useSectionNavigation";

// Long enough for the pointer to slip off the edge of the panel and back.
const leaveDelayMs = 150;

// The marks line up on the edge of the screen the strip stands at, and the
// panel opens away from it.
const collapsedVariants = tv({
  slots: {
    root: "self-start",
    strip: "min-h-control-md w-control-md justify-center rounded-xs p-xs",
    marks: "gap-xs",
    panel: "",
  },
  variants: {
    side: {
      left: { marks: "items-end", panel: "pr-xxs" },
      right: { marks: "items-start", panel: "pl-xxs" },
    },
  },
});

interface LandmarkNameProps {
  "aria-label": string | undefined;
  "aria-labelledby": string | undefined;
}

interface PanelProps extends LandmarkNameProps {
  ref: Ref<ComponentRef<typeof RNView>>;
  value: string | undefined;
  className: string;
  children: ReactNode;
}

// Read under the Popover, which publishes the height it leaves.
function Panel({
  ref,
  value,
  className,
  children,
  ...landmarkName
}: PanelProps): ReactNode {
  const maxHeight = usePopoverAvailableHeight();
  return (
    <View ref={ref} className={className} style={{ maxHeight }}>
      <Box
        role="navigation"
        className="surface-popover shrink web:w-[260px] web:max-w-full"
        {...landmarkName}
      >
        <TableOfContentsList value={value}>{children}</TableOfContentsList>
      </Box>
    </View>
  );
}

// The marks stand for the sections, which they declare: the items of the panel
// come and go with it.
function ignoreSection(): () => void {
  return () => {};
}

export interface CollapsedTableOfContentsProps extends LandmarkNameProps {
  context: TableOfContentsContextValue;
  panelSide: "left" | "right";
  children: ReactNode;
  className: string | undefined;
}

/**
 * One mark per section, the current one standing out, in a button that opens the
 * whole table over the page: hovered, or pressed where there is no hover.
 */
export function CollapsedTableOfContents({
  context,
  panelSide,
  children,
  className,
  ...landmarkName
}: CollapsedTableOfContentsProps): ReactNode {
  const triggerRef = useRef<ComponentRef<typeof RNView>>(null);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [panelNode, setPanelNode] = useState<ComponentRef<
    typeof RNView
  > | null>(null);
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hovered || pinned;
  const styles = collapsedVariants({ side: panelSide });

  const close = useCallback(() => {
    clearTimeout(leaveTimerRef.current);
    setHovered(false);
    setPinned(false);
  }, []);
  useEffect(() => {
    return () => {
      clearTimeout(leaveTimerRef.current);
    };
  }, []);
  usePanelFocus({ panelNode, triggerRef, pinned, close });

  const marksContext = useMemo(
    () => ({ ...context, presentation: "mark" as const }),
    [context],
  );
  const panelContext = useMemo(
    () => ({
      ...context,
      addSection: ignoreSection,
      pressSection: (press: SectionPress) => {
        const navigated = context.pressSection(press);
        if (navigated) close();
        return navigated;
      },
    }),
    [context, close],
  );

  // The panel is portaled, but its pointer events come through here as those of
  // a React child: crossing from the strip to it leaves neither.
  const enter = (event: NativePointerEvent): void => {
    // A tap fires enter and leave around itself: the panel would flash.
    if (event.nativeEvent.pointerType === "touch") return;
    clearTimeout(leaveTimerRef.current);
    setHovered(true);
  };
  const leave = (): void => {
    clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = setTimeout(() => {
      setHovered(false);
    }, leaveDelayMs);
  };

  return (
    <View
      className={styles.root({ className })}
      onPointerEnter={enter}
      onPointerLeave={leave}
    >
      <PressableBox
        ref={triggerRef}
        variant="soft"
        aria-expanded={open}
        className={styles.strip()}
        onPress={() => {
          if (pinned) close();
          else setPinned(true);
        }}
        {...landmarkName}
      >
        <View aria-hidden className={styles.marks()}>
          <TableOfContentsContextProvider value={marksContext}>
            {children}
          </TableOfContentsContextProvider>
        </View>
      </PressableBox>
      <Popover
        open={open}
        anchorRef={triggerRef}
        side={panelSide}
        width="content"
        onClose={close}
      >
        <TableOfContentsContextProvider value={panelContext}>
          <Panel
            ref={setPanelNode}
            value={context.value}
            className={styles.panel()}
            {...landmarkName}
          >
            {children}
          </Panel>
        </TableOfContentsContextProvider>
      </Popover>
    </View>
  );
}
