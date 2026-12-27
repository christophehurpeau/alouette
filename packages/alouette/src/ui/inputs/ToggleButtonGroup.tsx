import type { ReactNode } from "react";
import { StableAccentScope } from "../containers/StableAccentScope";
import { LeavingChipContext } from "../selection/LeavingChipContext";
import {
  type MultiSelectionGroupProps,
  useMultiSelectionValue,
} from "../selection/MultiSelectionContext";
import { SegmentedBar } from "../selection/SegmentedBar";
import type { SegmentedVariant } from "../selection/SelectionContext";
import { ToggleButtonGroupContextProvider } from "./ToggleButtonGroupContext";

export interface ToggleButtonGroupProps extends MultiSelectionGroupProps {
  /** Tightens the horizontal padding so many items fit on one row. */
  compact?: boolean;
  /**
   * The bar fills its container and its items share that width, instead of
   * being as wide as its content.
   */
  stretch?: boolean;
  /**
   * `icon` renders the items as square icon-only chips in a pill-shaped bar;
   * each item's `label` stays its accessible name, so an item must carry an
   * `icon`.
   */
  variant?: SegmentedVariant;
}

/**
 * A segmented bar where several items stay pressed at once. Its items are
 * independent toggle buttons, so each one is its own Tab stop: a `group` is no
 * composite widget, and arrow keys in it would be announced nowhere.
 */
export function ToggleButtonGroup({
  values,
  defaultValues,
  onValuesChange,
  accent,
  disabled,
  invalid,
  variant,
  compact,
  stretch,
  children,
  ...props
}: ToggleButtonGroupProps): ReactNode {
  const context = useMultiSelectionValue({
    values,
    defaultValues,
    onValuesChange,
    disabled,
    compact,
    // The items of a text bar always shrink, a `max-w-full` bar truncating its
    // labels where a narrow screen would clip the last items away. They have
    // nothing to grow into unless the bar itself is stretched.
    stretch: stretch === true || variant !== "icon",
    variant,
  });
  const ariaInvalidProps = { "aria-invalid": invalid === true };

  // Stable: `invalid` toggles while the form is edited, and a plain
  // AccentScope would remount the bar (and drop its focus) with it.
  return (
    <StableAccentScope accent={invalid ? "danger" : accent}>
      <ToggleButtonGroupContextProvider value={context}>
        <SegmentedBar
          role="group"
          className="max-w-full"
          stretch={stretch}
          variant={variant}
          {...ariaInvalidProps}
          {...props}
        >
          {/* The chips are independent: without the bar's leaving chip, one
              pressed as another is released fades in instead of sliding. */}
          <LeavingChipContext value={undefined}>{children}</LeavingChipContext>
        </SegmentedBar>
      </ToggleButtonGroupContextProvider>
    </StableAccentScope>
  );
}
