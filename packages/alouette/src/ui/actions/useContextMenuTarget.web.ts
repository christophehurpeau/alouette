import {
  type ComponentRef,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import type { View as RNView } from "react-native";
import type { EdgeRect } from "../containers/placePanel";
import type {
  ContextMenuTargetParams,
  UseContextMenuTargetParams,
} from "./useContextMenuTarget";

export type { ContextMenuTargetParams } from "./useContextMenuTarget";

const textFieldSelector =
  'input:not([type="checkbox"]):not([type="radio"]), textarea';

// Between an element and the menu the keyboard opens on it, as under a `Menu`
// trigger. Nothing separates the menu from the pointer.
const keyboardGapPx = 4; // spacing-xxs

function isTextField(element: Element): boolean {
  return (
    element.closest(textFieldSelector) !== null ||
    (element instanceof HTMLElement && element.isContentEditable)
  );
}

function isPointOnSelectedText({ clientX, clientY }: MouseEvent): boolean {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) return false;
  return [...selection.getRangeAt(0).getClientRects()].some(
    ({ left, right, top, bottom }) =>
      clientX >= left &&
      clientX <= right &&
      clientY >= top &&
      clientY <= bottom,
  );
}

function holdsSelectedText(element: Element): boolean {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) return false;
  return selection.containsNode(element, true);
}

function rectAround(element: Element): EdgeRect {
  const { left, top, right, bottom } = element.getBoundingClientRect();
  return {
    left,
    top: top - keyboardGapPx,
    right,
    bottom: bottom + keyboardGapPx,
  };
}

function rectAtPointer({ clientX, clientY }: MouseEvent): EdgeRect {
  return { left: clientX, top: clientY, right: clientX, bottom: clientY };
}

type LastInput = "keyboard" | "pointer" | "pointerOnSelectedText";

/**
 * Opens on `contextmenu`: a right click, a long press in the browsers that
 * fire it for one, or the context menu key and Shift+F10 on a focused element.
 *
 * On the DOM node rather than through props: react-native-web's Pressable sets
 * its own `onContextMenu`, and React would route here the events of a portal
 * the target renders (the panel of a `Menu` in the row).
 */
export function useContextMenuTarget({
  disabled,
  focusReturnRef,
  onOpen,
}: UseContextMenuTargetParams): ContextMenuTargetParams {
  const [target, setTarget] = useState<ComponentRef<typeof RNView> | null>(
    null,
  );
  // A `contextmenu` does not say what fired it, and its coordinates for the
  // keyboard differ between browsers.
  const lastInputRef = useRef<LastInput>("pointer");

  const onContextMenu = useEffectEvent((event: MouseEvent) => {
    const element = event.target as Element;
    // Already taken by a `ContextMenu` inside this one.
    if (event.defaultPrevented || isTextField(element)) return;
    const lastInput = lastInputRef.current;
    if (lastInput === "pointerOnSelectedText") return;
    if (lastInput === "keyboard" && holdsSelectedText(element)) return;
    event.preventDefault();
    // Browsers on macOS select the word under a right click before they fire
    // the event.
    if (lastInput === "pointer") window.getSelection()?.removeAllRanges();

    const focused = document.activeElement;
    focusReturnRef.current = (focused === null || focused === document.body
      ? target
      : focused) as unknown as ComponentRef<typeof RNView> | null;
    onOpen(
      lastInput === "keyboard" ? rectAround(element) : rectAtPointer(event),
    );
  });

  useEffect(() => {
    const node = target as unknown as HTMLElement | null;
    if (!node || disabled) return undefined;
    const controller = new AbortController();
    const { signal } = controller;
    node.addEventListener(
      "pointerdown",
      (event) => {
        lastInputRef.current = isPointOnSelectedText(event)
          ? "pointerOnSelectedText"
          : "pointer";
      },
      { signal, capture: true },
    );
    // On the document: with text selected and nothing focused, the key goes to
    // the body and the `contextmenu` to the text.
    document.addEventListener(
      "keydown",
      () => {
        lastInputRef.current = "keyboard";
      },
      { signal, capture: true },
    );
    node.addEventListener("contextmenu", onContextMenu, { signal });
    return () => {
      controller.abort();
    };
  }, [target, disabled]);

  return { ref: setTarget };
}
