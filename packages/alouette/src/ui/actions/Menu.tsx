import {
  type ComponentRef,
  type ReactNode,
  type Ref,
  useCallback,
  useRef,
  useState,
} from "react";
import type { View as RNView } from "react-native";
import type { Accent } from "../../core/AlouetteConfig";
import type { PopoverProps } from "../containers/Popover";
import { MenuPopover } from "./MenuPopover";

export interface MenuTriggerParams {
  ref: Ref<ComponentRef<typeof RNView>>;
  /** Opens the menu, or closes it. */
  onPress: () => void;
  "aria-haspopup": "menu";
  /** Whether the menu is open. */
  "aria-expanded": boolean;
}

export interface MenuProps {
  /** Renders the pressable that opens the menu; spread the params onto it. */
  render: (params: MenuTriggerParams) => ReactNode;
  /** Names the menu for assistive tech. */
  label: string;
  /**
   * Rendered above the items, outside the `menu` element: an identity row, a
   * section title. A menu owns menu items only, so a loose text node inside it
   * is announced as one.
   */
  header?: ReactNode;
  /**
   * Accent of the panel. Neutral by default, whatever the accent around the
   * trigger.
   */
  accent?: Accent;
  /**
   * Which edge of the trigger the panel lines up with: `end` (the default)
   * suits a small trigger at the end of a row, `start` a full-width one.
   * Anchored web only.
   */
  align?: PopoverProps["align"];
  /**
   * `top` opens the panel above the trigger, for one pinned at the bottom of
   * the viewport. Anchored web only.
   */
  side?: "bottom" | "top";
  /**
   * `content` (the default) sizes the panel to its items, for a trigger
   * narrower than them; `anchor` makes it exactly as wide as a full-width
   * trigger. Anchored web only.
   */
  width?: PopoverProps["width"];
  /** The menu opened or closed. */
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}

/**
 * A pressable that opens a list of actions: anchored under its trigger on web,
 * an overlay on native. Prefer it over a row of buttons for actions that are
 * secondary, rare or destructive.
 */
export function Menu({
  render,
  label,
  header,
  accent,
  align = "end",
  side = "bottom",
  width = "content",
  onOpenChange,
  children,
}: MenuProps): ReactNode {
  const triggerRef = useRef<ComponentRef<typeof RNView>>(null);
  const [open, setOpen] = useState(false);

  const setOpenState = useCallback(
    (next: boolean) => {
      setOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange],
  );
  const close = useCallback(() => {
    setOpenState(false);
  }, [setOpenState]);
  const toggle = useCallback(() => {
    setOpenState(!open);
  }, [open, setOpenState]);

  return (
    <>
      {render({
        ref: triggerRef,
        onPress: toggle,
        "aria-haspopup": "menu",
        "aria-expanded": open,
      })}
      <MenuPopover
        open={open}
        label={label}
        header={header}
        accent={accent}
        triggerRef={triggerRef}
        anchorRef={triggerRef}
        align={align}
        width={width}
        side={side}
        close={close}
      >
        {children}
      </MenuPopover>
    </>
  );
}
