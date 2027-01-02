import type { ReactNode } from "react";
import { createContext, use, useMemo } from "react";
import type { VariantProps } from "tailwind-variants";
import { tv } from "../../core/tv";
import { StableAccentScope } from "../containers/StableAccentScope";
import { View } from "../primitives/View";
import {
  type SelectionFieldProps,
  type SelectionGroupProps,
  useSelectionValue,
} from "../selection/SelectionContext";
import { useRovingFocus } from "../selection/useRovingFocus";
import { RadioContextProvider } from "./RadioContext";

const radioCardGroupVariants = tv({
  base: "gap-xs",
  variants: {
    layout: {
      list: "flex-col",
      stack: "flex-row flex-wrap",
    },
  },
  defaultVariants: { layout: "list" },
});

type RadioCardGroupVariantProps = VariantProps<typeof radioCardGroupVariants>;

export type RadioCardGroupLayout = NonNullable<
  RadioCardGroupVariantProps["layout"]
>;

export type RadioCardGroupVariant = "outlined" | "tonal";

interface RadioCardGroupAppearance {
  layout: RadioCardGroupLayout;
  variant: RadioCardGroupVariant;
}

const RadioCardGroupAppearanceContext = createContext<RadioCardGroupAppearance>(
  { layout: "list", variant: "tonal" },
);

/** Lets a card size itself for the row it flows in and take the group's material. */
export function useRadioCardGroupAppearance(): RadioCardGroupAppearance {
  return use(RadioCardGroupAppearanceContext);
}

export interface RadioCardGroupProps
  extends SelectionGroupProps, SelectionFieldProps, RadioCardGroupVariantProps {
  /**
   * `list` (the default) is one card per line, `stack` lays the cards side by
   * side over as many lines as they need.
   */
  layout?: RadioCardGroupVariantProps["layout"];
  /** The material every card shares: the selected card takes the accent, the
   * others the neutral theme. */
  variant?: RadioCardGroupVariant;
  className?: string;
}

export function RadioCardGroup({
  value,
  defaultValue,
  onValueChange,
  accent,
  disabled,
  invalid,
  layout,
  variant,
  className,
  children,
  ...props
}: RadioCardGroupProps): ReactNode {
  const context = useSelectionValue({
    value,
    defaultValue,
    onValueChange,
    disabled,
  });
  const appearance = useMemo(
    () => ({ layout: layout ?? "list", variant: variant ?? "tonal" }),
    [layout, variant],
  );
  const rovingFocusRef = useRovingFocus("radio");
  const ariaInvalidProps = { "aria-invalid": invalid === true };

  // Stable: `invalid` toggles while the form is edited, and a plain
  // AccentScope would remount the cards (and drop their focus) with it.
  return (
    <StableAccentScope accent={invalid ? "danger" : accent}>
      <RadioContextProvider value={context}>
        <RadioCardGroupAppearanceContext value={appearance}>
          <View
            ref={rovingFocusRef}
            role="radiogroup"
            className={radioCardGroupVariants({ layout, className })}
            {...ariaInvalidProps}
            {...props}
          >
            {children}
          </View>
        </RadioCardGroupAppearanceContext>
      </RadioContextProvider>
    </StableAccentScope>
  );
}
