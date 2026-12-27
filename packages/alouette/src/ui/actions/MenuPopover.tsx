import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  type RefObject,
  useMemo,
  useRef,
  useState,
} from "react";
import type { View as RNView } from "react-native";
import type { Accent } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { Box } from "../containers/Box";
import { Popover, type PopoverProps } from "../containers/Popover";
import { usePopoverAvailableHeight } from "../containers/PopoverAvailableHeight";
import { ScrollView } from "../primitives/ScrollView";
import { View } from "../primitives/View";
import { MenuContextProvider } from "./MenuContext";
import { useMenuKeyboard } from "./useMenuKeyboard";

export interface MenuPopoverProps extends Pick<
  PopoverProps,
  "align" | "anchorRect" | "anchorRef" | "width"
> {
  open: boolean;
  close: () => void;
  label: string;
  header: ReactNode;
  accent: Accent | undefined;
  side?: "bottom" | "top";
  /** What takes the focus back once the menu is closed. */
  triggerRef: RefObject<ComponentRef<typeof RNView> | null>;
  children: ReactNode;
}

const menuPanelVariants = tv({
  variants: { side: { top: "pb-xxs", bottom: "pt-xxs" } },
});

interface MenuPanelProps {
  ref: Ref<ComponentRef<typeof RNView>>;
  /** The side of its trigger, to keep a gap from; unset, it keeps none. */
  side: MenuPopoverProps["side"];
  header: ReactNode;
  children: ReactNode;
}

// Read under the Popover, which publishes the height left on the side it
// opens on: the panel is capped to it and the items scroll, the header
// staying in place. The panel and the surface shrink to the cap — a View does
// not by default — and the ScrollView takes what the header leaves.
function MenuPanel({ ref, side, header, children }: MenuPanelProps): ReactNode {
  const availableHeight = usePopoverAvailableHeight();
  return (
    <View
      ref={ref}
      className={menuPanelVariants({ side })}
      style={
        availableHeight === undefined
          ? undefined
          : { maxHeight: availableHeight }
      }
    >
      <Box className="surface-popover min-w-[220px] shrink">
        {header === undefined ? null : (
          <View className="px-m py-xs">{header}</View>
        )}
        <ScrollView>{children}</ScrollView>
      </Box>
    </View>
  );
}

/** The open list of a `Menu` or a `ContextMenu`, wherever it is anchored. */
export function MenuPopover({
  open,
  close,
  label,
  header,
  accent,
  side,
  triggerRef,
  children,
  ...anchorProps
}: MenuPopoverProps): ReactNode {
  const panelRef = useRef<ComponentRef<typeof RNView>>(null);
  const [menuNode, setMenuNode] = useState<ComponentRef<typeof RNView> | null>(
    null,
  );

  useMenuKeyboard({ menuNode, panelRef, triggerRef, close });

  const contextValue = useMemo(() => ({ close }), [close]);

  return (
    <Popover
      {...anchorProps}
      open={open}
      side={side}
      placement="top"
      accent={accent ?? "neutral"}
      onClose={close}
    >
      <MenuPanel ref={panelRef} side={side} header={header}>
        <MenuContextProvider value={contextValue}>
          <View ref={setMenuNode} role="menu" aria-label={label}>
            {children}
          </View>
        </MenuContextProvider>
      </MenuPanel>
    </Popover>
  );
}
