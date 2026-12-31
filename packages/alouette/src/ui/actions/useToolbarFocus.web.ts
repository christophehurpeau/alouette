import { type ComponentRef, useEffect, useState } from "react";
import type { View as RNView } from "react-native";
import { type RovingStep, resolveRovingIndex } from "../selection/rovingStep";
import {
  type ToolbarOrientation,
  leavesTextField,
  resolveToolbarStep,
} from "./toolbarKeys";
import type { ToolbarRef } from "./useToolbarFocus";

// `[role][tabindex]` is a pressable that is no `<button>` (a radio, a
// checkbox). The bar's own scroller has a tabindex and no role.
const controlSelector = [
  "a[href]",
  "button",
  'input:not([type="hidden"])',
  "select",
  "textarea",
  "[role][tabindex]",
].join(", ");

function isLaidOutControl(element: HTMLElement): boolean {
  return (
    !element.matches(':disabled, [aria-disabled="true"]') &&
    // A group may be hidden at a breakpoint.
    element.checkVisibility()
  );
}

function isEnabledControl(element: HTMLElement): boolean {
  return (
    isLaidOutControl(element) &&
    element.checkVisibility({ visibilityProperty: true })
  );
}

const textInputTypes = new Set([
  "text",
  "search",
  "url",
  "tel",
  "password",
  "email",
  "number",
]);

/** Whether the control needs the key itself rather than giving it to the bar. */
function keepsKey(
  control: HTMLElement,
  step: RovingStep,
  orientation: ToolbarOrientation,
): boolean {
  // An open listbox moves its own cursor.
  if (
    control.getAttribute("role") === "combobox" &&
    control.getAttribute("aria-expanded") === "true"
  ) {
    return true;
  }
  if (control instanceof HTMLTextAreaElement) {
    return !leavesTextField(step, control);
  }
  if (control instanceof HTMLInputElement && textInputTypes.has(control.type)) {
    // Up and Down have nowhere to go on a single line.
    return orientation === "vertical" && typeof step === "number"
      ? false
      : !leavesTextField(step, control);
  }
  return false;
}

/**
 * Makes the toolbar one Tab stop, the control last focused (else the first
 * enabled one), and moves between its enabled controls with the arrow keys of
 * its axis, wrapping, and Home / End.
 *
 * Apart from `useRovingFocus`, whose items share one role and are selected as
 * the focus reaches them: a toolbar holds any control, and running one is
 * never a consequence of moving. The controls are read from the DOM, so the
 * buttons are the usual ones and know nothing of the bar.
 *
 * The keydown listener captures: a radio group nested in the bar would
 * otherwise take Left / Right as its own and select. It keeps the arrows
 * across the bar's axis, per WAI-ARIA.
 */
export function useToolbarFocus(orientation: ToolbarOrientation): ToolbarRef {
  const [toolbarNode, setToolbarNode] = useState<ComponentRef<
    typeof RNView
  > | null>(null);

  useEffect(() => {
    const toolbar = toolbarNode as HTMLElement | null;
    if (!toolbar) return undefined;
    let lastFocused: HTMLElement | undefined;

    const readAllControls = (): HTMLElement[] => [
      ...toolbar.querySelectorAll<HTMLElement>(controlSelector),
    ];
    const readControls = (): HTMLElement[] =>
      readAllControls().filter(isEnabledControl);

    const findTabStop = (controls: HTMLElement[]): HTMLElement | undefined => {
      const last = lastFocused;
      if (last === undefined || !toolbar.contains(last)) return controls[0];
      if (controls.includes(last)) return last;
      // Disabled since (an Undo with nothing left to undo): the browser goes on
      // from where it was, so the stop is the control after it.
      return (
        controls.find(
          (control) =>
            // oxlint-disable-next-line no-bitwise -- the DOM returns a bit mask
            (last.compareDocumentPosition(control) &
              Node.DOCUMENT_POSITION_FOLLOWING) !==
            0,
        ) ?? controls[0]
      );
    };

    const applyTabStop = (): void => {
      const controls = readAllControls();
      // Nothing tells when an ancestor's `visibility` shows the bar again, so
      // it has its stop while hidden.
      const tabStop =
        findTabStop(controls.filter(isEnabledControl)) ??
        findTabStop(controls.filter(isLaidOutControl));
      // The disabled and hidden ones too: the last stop may have become one.
      for (const control of controls) {
        const tabIndex = control === tabStop ? "0" : "-1";
        if (control.getAttribute("tabindex") !== tabIndex) {
          control.setAttribute("tabindex", tabIndex);
        }
      }
    };

    const onFocusIn = (event: FocusEvent): void => {
      const target = event.target as HTMLElement;
      if (target.matches(controlSelector)) lastFocused = target;
      applyTabStop();
    };

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }
      if (event.isComposing) return;
      const step = resolveToolbarStep(event.key, orientation);
      if (step === undefined) return;
      const controls = readControls();
      const target = event.target as HTMLElement;
      const current = controls.indexOf(target);
      if (current === -1 || keepsKey(target, step, orientation)) return;
      event.preventDefault();
      event.stopPropagation();
      controls[resolveRovingIndex(step, current, controls.length)]?.focus();
    };

    applyTabStop();
    // `tabindex` too: a nested radio group and react-native-web write their
    // own. The bar only writes a value that differs, so this settles. `class`
    // and `style` show and hide a group.
    const mutationObserver = new MutationObserver(applyTabStop);
    mutationObserver.observe(toolbar, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [
        "tabindex",
        "disabled",
        "aria-disabled",
        "class",
        "style",
      ],
    });
    // A breakpoint shows and hides controls without touching the DOM, nor
    // always the size of the bar, which itself may be mounted hidden.
    const resizeObserver = new ResizeObserver(applyTabStop);
    resizeObserver.observe(toolbar);
    window.addEventListener("resize", applyTabStop);
    toolbar.addEventListener("keydown", onKeyDown, { capture: true });
    toolbar.addEventListener("focusin", onFocusIn);
    return () => {
      mutationObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("resize", applyTabStop);
      toolbar.removeEventListener("keydown", onKeyDown, { capture: true });
      toolbar.removeEventListener("focusin", onFocusIn);
    };
  }, [toolbarNode, orientation]);

  return setToolbarNode;
}
