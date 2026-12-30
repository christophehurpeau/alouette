import {
  Children,
  Fragment,
  type ReactElement,
  type ReactNode,
  isValidElement,
} from "react";
import { useDensity } from "../../core/DensityContext";
import { tv } from "../../core/tv";
import { DescriptionListContextProvider } from "./DescriptionListContext";
import { DescriptionListElement } from "./descriptionElements";

export type DescriptionListLayout = "grid" | "inline" | "stacked";

const descriptionListVariants = tv({
  base: "min-w-0",
  variants: {
    layout: {
      stacked: "flex flex-col gap-control-inset",
      inline: "flex flex-col gap-control-inset",
      // Native has no grid: the pairs wrap on their own bases, each with its
      // gutter on the right, the last one of a row hanging out of the list.
      grid: "flex flex-row flex-wrap native:-mr-l web:grid web:gap-x-l",
    },
    columns: { 2: "", 3: "" },
    density: { comfortable: "", compact: "" },
  },
  // As many columns as the list holds at 200px each, up to the count asked: a
  // track is never narrower than its share of that count. The pixel taken off
  // that share absorbs its rounding, which would drop a column.
  compoundVariants: [
    {
      layout: "grid",
      columns: 2,
      class:
        "web:grid-cols-[repeat(auto-fill,minmax(min(100%,max(200px,calc((100%_-_24px)_/_2_-_1px))),1fr))]",
    },
    {
      layout: "grid",
      columns: 3,
      class:
        "web:grid-cols-[repeat(auto-fill,minmax(min(100%,max(200px,calc((100%_-_48px)_/_3_-_1px))),1fr))]",
    },
    { layout: "grid", density: "comfortable", class: "gap-y-m" },
    { layout: "grid", density: "compact", class: "gap-y-xs" },
  ],
});

// A fragment grouping conditional items is not a row of its own.
function flattenItems(children: ReactNode): ReactElement[] {
  return Children.toArray(children)
    .filter(isValidElement)
    .flatMap((child) =>
      child.type === Fragment
        ? flattenItems((child.props as { children?: ReactNode }).children).map(
            (item) => (
              <Fragment key={[child.key, item.key].join("")}>{item}</Fragment>
            ),
          )
        : [child],
    );
}

interface DescriptionListBaseProps {
  /** `DescriptionItem`s. */
  children: ReactNode;
  /** Shown, and read, in place of a missing value. */
  emptyValue?: string;
  className?: string;
}

export interface StackedDescriptionListProps extends DescriptionListBaseProps {
  /** Each label above its value. */
  layout?: "stacked";
  /** Draws a hairline between two items. */
  divided?: boolean;
  labelWidth?: never;
  columns?: never;
}

export interface InlineDescriptionListProps extends DescriptionListBaseProps {
  /**
   * Labels in one column, values in another. In a list too narrow for both,
   * every value goes under its label.
   */
  layout: "inline";
  /** Draws a hairline between two items. */
  divided?: boolean;
  /** Width of the label column, in pixels. A longer label wraps inside it. */
  labelWidth?: number;
  columns?: never;
}

export interface GridDescriptionListProps extends DescriptionListBaseProps {
  /** Stacked pairs flowing in columns, as many as the width allows. */
  layout: "grid";
  /** The most columns, on a wide screen. */
  columns?: 2 | 3;
  divided?: never;
  labelWidth?: never;
}

export type DescriptionListProps =
  | GridDescriptionListProps
  | InlineDescriptionListProps
  | StackedDescriptionListProps;

/**
 * Read-only label and value pairs: the details of an order, an account, a
 * record. A `<dl>` on web.
 */
export function DescriptionList({
  layout = "stacked",
  labelWidth = 160,
  columns = 2,
  divided = false,
  emptyValue = "None",
  className,
  children,
}: DescriptionListProps): ReactNode {
  const density = useDensity();

  return (
    <DescriptionListElement
      className={descriptionListVariants({
        layout,
        columns,
        density,
        className,
      })}
    >
      {flattenItems(children).map((item, index) => (
        <DescriptionListContextProvider
          key={item.key}
          value={{
            layout,
            labelWidth: layout === "inline" ? labelWidth : undefined,
            columns,
            divided,
            emptyValue,
            first: index === 0,
          }}
        >
          {item}
        </DescriptionListContextProvider>
      ))}
    </DescriptionListElement>
  );
}
