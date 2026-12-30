import { Children, type ReactNode } from "react";
import { tv } from "../../core/tv";
import { Text } from "../primitives/Text";
import { useDescriptionListContext } from "./DescriptionListContext";
import {
  DescriptionPairElement,
  DescriptionTermElement,
  DescriptionValueElement,
} from "./descriptionElements";

// `min-w-0` on both sides: a flex item is otherwise as wide as its longest
// word, which a URL or an id then pushes out of its column.
const descriptionItemVariants = tv({
  slots: {
    pair: "flex",
    term: "flex flex-col min-w-0",
    label: "font-body-bold text-base",
    value: "flex flex-col gap-xxs min-w-0",
    text: "text-base select-auto",
    empty: "text-base text-muted",
  },
  variants: {
    layout: {
      stacked: { pair: "flex-col gap-xxs" },
      // Two columns while the row holds both, the value under its label
      // otherwise: the row wraps on the fixed bases, never on the content, so
      // every row of a list switches at the same width, whatever holds the
      // list. The value takes all the room left on a shared line, and the
      // label the whole line once alone on it.
      inline: {
        pair: "flex-row flex-wrap items-baseline gap-x-m gap-y-xxs",
        term: "grow shrink",
        value: "grow-[9999] shrink basis-[160px]",
      },
      // The bases size the columns on native, which has no grid; a grid item
      // ignores them on web.
      grid: { pair: "flex-col gap-xxs min-w-0 native:pr-l" },
    },
    columns: { 2: {}, 3: {} },
    first: { true: {}, false: {} },
    divided: { true: {}, false: {} },
  },
  compoundVariants: [
    {
      layout: ["stacked", "inline"],
      first: false,
      class: { pair: "pt-control-inset" },
    },
    {
      divided: true,
      first: false,
      class: { pair: "border-t border-border-muted" },
    },
    { layout: "grid", columns: 2, class: { pair: "basis-full sm:basis-1/2" } },
    {
      layout: "grid",
      columns: 3,
      class: { pair: "basis-full sm:basis-1/2 lg:basis-1/3" },
    },
  ],
});

export interface DescriptionItemProps {
  label: string;
  /**
   * The value: text, wrapped in a `Text`, or any node laid out as is. A link
   * or a `Code` goes in a `<Text className="text-base">`, on the line of its
   * label. Without a value, the item shows the list's `emptyValue`.
   */
  children?: ReactNode;
}

/** One label and its value, in a `DescriptionList`. */
export function DescriptionItem({
  label,
  children,
}: DescriptionItemProps): ReactNode {
  const { layout, labelWidth, columns, divided, emptyValue, first } =
    useDescriptionListContext();
  const styles = descriptionItemVariants({ layout, columns, divided, first });
  const parts = Children.toArray(children).filter((part) => part !== "");
  const isEmpty = parts.length === 0;
  const isText = parts.every(
    (part) => typeof part === "string" || typeof part === "number",
  );

  return (
    <DescriptionPairElement textOnly={isText} className={styles.pair()}>
      <DescriptionTermElement width={labelWidth} className={styles.term()}>
        <Text className={styles.label()}>{label}</Text>
      </DescriptionTermElement>
      <DescriptionValueElement className={styles.value()}>
        {isText ? (
          <Text className={isEmpty ? styles.empty() : styles.text()}>
            {isEmpty ? emptyValue : children}
          </Text>
        ) : (
          children
        )}
      </DescriptionValueElement>
    </DescriptionPairElement>
  );
}
