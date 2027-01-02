import { Breakpoints, IconButton, View } from "alouette";
import { XRegularIcon } from "alouette-icons/phosphor-icons/X";
import { type ReactNode, useEffect, useRef } from "react";

export interface SmallScreenMenuProps {
  onClose: () => void;
  /** Renders the sidebar, with the button closing it in its `actions`. */
  render: (closeButton: ReactNode) => ReactNode;
}

/**
 * The sidebar over the whole screen, under the width which shows it beside the
 * page. It is a ground of its own, not a raised panel: the current page is a
 * raised chip, which only a lowered ground sets apart.
 */
export function SmallScreenMenu({
  onClose,
  render,
}: SmallScreenMenuProps): ReactNode {
  const closeButtonRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const opener = document.activeElement;
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== "Escape") return;
      // The key closes the select first, when it is open.
      if (
        menuRef.current?.querySelector("[role=combobox][aria-expanded=true]")
      ) {
        return;
      }
      onCloseRef.current();
    };
    const wideScreen = window.matchMedia(`(min-width: ${Breakpoints.LARGE}px)`);
    const onWideScreen = (): void => {
      onCloseRef.current();
    };
    // Captured: before the select handles the key and closes.
    document.addEventListener("keydown", onKeyDown, true);
    wideScreen.addEventListener("change", onWideScreen);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      wideScreen.removeEventListener("change", onWideScreen);
      // Unless it has gone elsewhere, as to the search opened from the menu.
      if (
        opener instanceof HTMLElement &&
        document.activeElement === document.body
      ) {
        opener.focus();
      }
    };
  }, []);

  return (
    <View
      ref={menuRef as never}
      role="dialog"
      aria-modal
      aria-label="Menu"
      className="fixed inset-0 bg-lowered lg:hidden"
    >
      {render(
        <IconButton
          ref={closeButtonRef as never}
          variant="soft"
          icon={<XRegularIcon />}
          aria-label="Close the menu"
          onPress={onClose}
        />,
      )}
    </View>
  );
}
