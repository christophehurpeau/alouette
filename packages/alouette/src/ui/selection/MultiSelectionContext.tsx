import type { Provider, ReactNode } from "react";
import { createContext, use, useMemo } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { useControllableValues } from "../../core/useControllableValues";

export interface MultiSelectionContextValue {
  values: readonly string[];
  onToggle: (value: string) => void;
  disabled?: boolean;
}

export interface MultiSelectionGroupProps {
  /** Controlled checked values. */
  values?: readonly string[];
  /** Initial checked values for uncontrolled usage. */
  defaultValues?: readonly string[];
  /** Called with all the checked values, at each press. */
  onValuesChange?: (values: string[]) => void;
  /**
   * Accent of the options. Defaults to the inherited accent, or `brand` outside
   * an accent scope.
   */
  accent?: Accent;
  /** Disables every option. An option can also be disabled alone. */
  disabled?: boolean;
  /**
   * The group is in error: its options take the danger accent and it is
   * `aria-invalid`. From `FormItem`'s render params, next to `describedBy`.
   * There is no `aria-required`: ARIA does not allow it on a `group`, and no
   * role says "at least one", so FormItem's marker carries it.
   */
  invalid?: boolean;
  /** Names the group, unless a visible title does (`aria-labelledby`). */
  "aria-label"?: string;
  /** Id of the visible title naming the group. */
  "aria-labelledby"?: string;
  /**
   * Ids of the texts describing the field, `FormItem`'s `describedBy`. Untyped
   * by react-native; web only in effect.
   */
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

export type MultiSelectionValueProps = Pick<
  MultiSelectionGroupProps,
  "defaultValues" | "disabled" | "onValuesChange" | "values"
>;

export function useMultiSelectionValue({
  values: controlledValues,
  defaultValues,
  onValuesChange,
  disabled,
}: MultiSelectionValueProps): MultiSelectionContextValue {
  const [values, onToggle] = useControllableValues({
    values: controlledValues,
    defaultValues,
    onValuesChange,
  });
  return useMemo(
    () => ({ values, onToggle, disabled }),
    [values, onToggle, disabled],
  );
}
