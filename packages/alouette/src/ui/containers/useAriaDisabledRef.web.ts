import { type ComponentRef, useEffect, useRef } from "react";
import type { View as RNView } from "react-native";
import type { AriaDisabledRef } from "./useAriaDisabledRef";

/**
 * Set on the DOM rather than through the prop, which react-native-web turns
 * into the native `disabled` attribute too: the button would lose the focus.
 */
export function useAriaDisabledRef(ariaDisabled: boolean): AriaDisabledRef {
  const ref = useRef<ComponentRef<typeof RNView>>(null);
  useEffect(() => {
    const element = ref.current as HTMLElement | null;
    if (!element || !ariaDisabled) return undefined;
    element.setAttribute("aria-disabled", "true");
    return () => {
      element.removeAttribute("aria-disabled");
    };
  }, [ariaDisabled]);
  return ref;
}
