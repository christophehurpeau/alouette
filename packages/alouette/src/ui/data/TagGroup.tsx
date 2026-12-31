import type { ReactNode } from "react";
import { twMerge } from "../../core/twMerge";
import { View } from "../primitives/View";
import { TagGroupContextProvider } from "./TagGroupContext";
import { useTagRemovalFocus } from "./useTagRemovalFocus";

export interface TagGroupProps {
  /** Names the list ("Recipients"), unless a visible label does. */
  "aria-label"?: string;
  /** The id of the visible label naming the list. */
  "aria-labelledby"?: string;
  /** `Tag`s only: any other control goes beside the group. */
  children: ReactNode;
  className?: string;
}

/**
 * The list of the `Tag`s of one value, wrapping over as many lines as it
 * needs. On web, removing the focused tag moves the focus to its neighbor.
 */
export function TagGroup({
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  children,
  className,
}: TagGroupProps): ReactNode {
  const removalFocusRef = useTagRemovalFocus();
  return (
    <View
      ref={removalFocusRef}
      role="list"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      // No row gap: a tag is as high as its tap target, which already leaves
      // one between the chips of two lines.
      className={twMerge("flex-row flex-wrap gap-x-xs", className)}
    >
      <TagGroupContextProvider value>{children}</TagGroupContextProvider>
    </View>
  );
}
