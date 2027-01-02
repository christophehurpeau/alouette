import { type ComponentRef, type RefObject, useEffect, useRef } from "react";
import { type View as RNView, TextInput, type ViewProps } from "react-native";

export interface InertContent {
  /** The region the content is in, which holds the focus while it is inert. */
  regionRef: RefObject<ComponentRef<typeof RNView> | null>;
  contentRef: RefObject<ComponentRef<typeof RNView> | null>;
  contentProps: Pick<
    ViewProps,
    | "accessibilityElementsHidden"
    | "importantForAccessibility"
    | "pointerEvents"
  >;
}

/**
 * Makes a mounted content impossible to press, focus or reach with assistive
 * tech while `inert`. A field being edited in it is blurred, which closes its
 * keyboard, then focused again, unless another one was in the meantime.
 */
export function useInertContent(inert: boolean): InertContent {
  const regionRef = useRef<ComponentRef<typeof RNView>>(null);
  const contentRef = useRef<ComponentRef<typeof RNView>>(null);

  useEffect(() => {
    if (!inert) return undefined;
    const field = TextInput.State.currentlyFocusedInput();
    if (!field || !contentRef.current?.contains(field)) return undefined;
    field.blur();
    return () => {
      if (field.isConnected && !TextInput.State.currentlyFocusedInput()) {
        field.focus();
      }
    };
  }, [inert]);

  return {
    regionRef,
    contentRef,
    contentProps: {
      pointerEvents: inert ? "none" : "auto",
      importantForAccessibility: inert ? "no-hide-descendants" : "auto",
      accessibilityElementsHidden: inert,
    },
  };
}
