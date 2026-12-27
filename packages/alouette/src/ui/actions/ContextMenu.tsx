import {
  type ComponentRef,
  type ReactNode,
  useCallback,
  useRef,
  useState,
} from "react";
import type { View as RNView } from "react-native";
import type { EdgeRect } from "../containers/placePanel";
import type { MenuProps } from "./Menu";
import { MenuPopover } from "./MenuPopover";
import {
  type ContextMenuTargetParams,
  useContextMenuTarget,
} from "./useContextMenuTarget";

export type { ContextMenuTargetParams } from "./useContextMenuTarget";

export interface ContextMenuProps extends Pick<
  MenuProps,
  "accent" | "children" | "header" | "label" | "onOpenChange"
> {
  /**
   * Renders the element the menu belongs to; spread the params onto it. It has
   * to be a pressable for the long press of native, and for the keyboard to
   * reach the menu.
   */
  render: (params: ContextMenuTargetParams) => ReactNode;
  /** Leaves the element its own long press, and the browser's menu. */
  disabled?: boolean;
}

interface Opening {
  /** Remounts the panel, so that it is never placed from the previous rect. */
  key: number;
  anchorRect: EdgeRect | undefined;
}

/**
 * The menu of actions of an element, opened where the pointer is by a right
 * click on web and by a long press on native. Nothing on screen tells it is
 * there: every action in it must also be reachable another way, a `Menu` with
 * the same items behind a visible button.
 *
 * A text field and selected text keep the browser's own menu.
 */
export function ContextMenu({
  render,
  label,
  header,
  accent,
  disabled = false,
  onOpenChange,
  children,
}: ContextMenuProps): ReactNode {
  const focusReturnRef = useRef<ComponentRef<typeof RNView>>(null);
  const [open, setOpen] = useState(false);
  const [opening, setOpening] = useState<Opening>({
    key: 0,
    anchorRect: undefined,
  });

  const close = useCallback(() => {
    setOpen(false);
    onOpenChange?.(false);
  }, [onOpenChange]);

  const targetParams = useContextMenuTarget({
    disabled,
    focusReturnRef,
    onOpen: (anchorRect) => {
      setOpening((previous) => ({ key: previous.key + 1, anchorRect }));
      setOpen(true);
      onOpenChange?.(true);
    },
  });

  return (
    <>
      {render(targetParams)}
      <MenuPopover
        key={opening.key}
        open={open}
        label={label}
        header={header}
        accent={accent}
        triggerRef={focusReturnRef}
        anchorRect={opening.anchorRect}
        width="content"
        close={close}
      >
        {children}
      </MenuPopover>
    </>
  );
}
