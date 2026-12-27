import type { Provider, ReactNode } from "react";
import { createContext, use, useMemo } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { useControllableValues } from "../../core/useControllableValues";
import type { SegmentedVariant } from "./SelectionContext";

export interface MultiSelectionContextValue {
  values: readonly string[];
  onToggle: (value: string) => void;
  disabled?: boolean;
  /** Tighter horizontal padding, for a segmented group holding many options. */
  compact?: boolean;
  /** The items of a segmented group share the bar's width, or shrink into it. */
  stretch?: boolean;
  /** Set by a segmented group only. */
  variant?: SegmentedVariant;
}

export interface MultiSelectionGroupProps {
  /** Controlled checked values. */
  values?: readonly string[];
  /** Initial checked values for uncontrolled usage. */
  defaultValues?: readonly string[];
  onValuesChange?: (values: string[]) => void;
  accent?: Accent;
  disabled?: boolean;
  /**
   * The group is in error: its options take the danger accent and it is
   * `aria-invalid`. From `FormItem`'s render params, next to `describedBy`.
   * There is no `aria-required`: ARIA does not allow it on a `group`, and no
   * role says "at least one" — FormItem's marker carries it.
   */
  invalid?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** Untyped by react-native: react-native-web forwards it, native ignores it. */
  "aria-describedby"?: string;
  children: ReactNode;
}

export interface MultiSelectionContext {
  MultiSelectionContextProvider: Provider<
    MultiSelectionContextValue | undefined
  >;
  useMultiSelection: () => MultiSelectionContextValue;
  /** For a child that also renders outside any group (a standalone Checkbox). */
  useOptionalMultiSelection: () => MultiSelectionContextValue | undefined;
}

/** One context per group family, so a misplaced child gets a precise error. */
export function createMultiSelectionContext(
  missingProviderMessage: string,
): MultiSelectionContext {
  const Context = createContext<MultiSelectionContextValue | undefined>(
    undefined,
  );
  return {
    MultiSelectionContextProvider: Context.Provider,
    useMultiSelection: () => {
      const context = use(Context);
      if (!context) {
        throw new Error(missingProviderMessage);
      }
      return context;
    },
    useOptionalMultiSelection: () => use(Context),
  };
}

export interface MultiSelectionValueProps extends Pick<
  MultiSelectionGroupProps,
  "defaultValues" | "disabled" | "onValuesChange" | "values"
> {
  compact?: boolean;
  stretch?: boolean;
  variant?: SegmentedVariant;
}

export function useMultiSelectionValue({
  values: controlledValues,
  defaultValues,
  onValuesChange,
  disabled,
  compact,
  stretch,
  variant,
}: MultiSelectionValueProps): MultiSelectionContextValue {
  const [values, onToggle] = useControllableValues({
    values: controlledValues,
    defaultValues,
    onValuesChange,
  });
  return useMemo(
    () => ({ values, onToggle, disabled, compact, stretch, variant }),
    [values, onToggle, disabled, compact, stretch, variant],
  );
}
