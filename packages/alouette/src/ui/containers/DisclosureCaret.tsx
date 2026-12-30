import { CaretRightRegularIcon } from "alouette-icons/phosphor-icons/CaretRight";
import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";

const disclosureCaretVariants = tv({
  // Icon reads only the tint from its className, so the rotation sits on a
  // wrapping view.
  base: "transition-transform duration-disclose ease-standard",
  variants: {
    expanded: { true: "rotate-90", false: "rotate-0" },
  },
});

export interface DisclosureCaretProps {
  expanded: boolean;
  /** The `text-*` ink of the glyph. */
  className: string;
}

/** The caret leading a header that shows or hides the content below it. */
export function DisclosureCaret({
  expanded,
  className,
}: DisclosureCaretProps): ReactNode {
  return (
    <View className={disclosureCaretVariants({ expanded })}>
      <Icon icon={<CaretRightRegularIcon />} size={16} className={className} />
    </View>
  );
}
