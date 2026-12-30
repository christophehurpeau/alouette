import {
  Children,
  type ElementType,
  type ReactElement,
  type ReactNode,
  isValidElement,
} from "react";

export interface BarListRowProps {
  value: number;
  valueLabel?: string;
  href?: string;
  onPress?: unknown;
}

export interface BarListRowsSummary {
  /** The largest value, 0 when no row has a positive one. */
  max: number;
  /** One line per distinct width a value can take, see `valueShapeOf`. */
  valueShapes: string;
  /** Whether at least one row is pressable. */
  interactive: boolean;
}

/** The share of the track a value fills, from 0 to 1. */
export function barRatio(value: number, max: number): number {
  if (!(value > 0) || !(max > 0)) return 0;
  return Math.min(value / max, 1);
}

export function valueTextOf({
  value,
  valueLabel,
}: Pick<BarListRowProps, "value" | "valueLabel">): string {
  return valueLabel ?? String(value);
}

/**
 * The value with its digits replaced by zeros: tabular digits share one width,
 * so two values of the same shape are as wide as each other.
 */
export function valueShapeOf(valueText: string): string {
  return valueText.replaceAll(/\d/g, "0");
}

interface ReadRow {
  props: BarListRowProps;
  interactive: boolean;
}

function readRows(
  children: ReactNode,
  itemType: ElementType,
  interactive: boolean,
): ReadRow[] {
  return Children.toArray(children)
    .filter((child): child is ReactElement => isValidElement(child))
    .flatMap((child) => {
      const props = child.props as BarListRowProps & { children?: ReactNode };
      // A router's `<Link asChild>` holds the href the row receives.
      const isInteractive =
        interactive || props.href !== undefined || props.onPress !== undefined;
      return child.type === itemType
        ? [{ props, interactive: isInteractive }]
        : readRows(props.children, itemType, isInteractive);
    });
}

/**
 * What the rows of a list share, read from the elements: known on the first
 * render, a prerendered one included. A row is found through the elements
 * around it (a fragment, a `<Link asChild>`), not inside a component that
 * renders it.
 */
export function summarizeBarListRows(
  children: ReactNode,
  itemType: ElementType,
): BarListRowsSummary {
  const rows = readRows(children, itemType, false);
  const shapes = new Set(
    rows.map(({ props }) => valueShapeOf(valueTextOf(props))),
  );
  return {
    max: Math.max(0, ...rows.map(({ props }) => props.value)),
    valueShapes: [...shapes].join("\n"),
    interactive: rows.some((row) => row.interactive),
  };
}
