import { type ReactNode, useMemo } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useButtonDefaultAccent } from "../../core/NeutralButtonsContext";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { useControllableValue } from "../../core/useControllableValue";
import type { SVGIconElement } from "../primitives/Icon";
import { MenuCaret } from "../primitives/MenuCaret";
import { View } from "../primitives/View";
import {
  Button,
  type ButtonProps,
  type ButtonSize,
  type ButtonState,
} from "./Button";
import { Menu } from "./Menu";
import { PressableBox } from "./PressableBox";
import {
  SplitButtonContextProvider,
  type SplitButtonContextValue,
} from "./SplitButtonContext";
import { type ActionHandle, resolveActionProps } from "./useAction";
import { useButtonStatePending } from "./useButtonStatePending";

// The radius of each segment's inner edge is dropped after the pill radius
// `Button` and `PressableBox` set: a side utility sorts after the shorthand.
const splitButtonVariants = tv({
  slots: {
    group: "flex-row items-stretch self-start",
    main: "rounded-r-none",
    caret: "flex-center rounded-full rounded-l-none",
    caretIcon: "",
  },
  variants: {
    size: {
      sm: { caret: "pl-xxs pr-xs min-w-control-sm min-h-control-sm" },
      md: { caret: "pl-xxs pr-xs min-w-control-md min-h-control-md" },
      lg: { caret: "pl-xs pr-sm min-w-control-lg min-h-control-lg" },
    },
    // The divider is the caret's left border. An outlined caret leans on the
    // main button's right border instead: two side by side would double it.
    variant: {
      tonal: { caret: "border-l border-border-muted" },
      filled: { caret: "border-l" },
      outlined: { caret: "border-l-0" },
    },
    disabled: { true: {}, false: {} },
  },
  compoundVariants: [
    // One shadow for the whole pill: the segments drop theirs (`raised`),
    // since each one's would fall on the other at the joint.
    {
      variant: "tonal",
      disabled: false,
      class: { group: "rounded-full shadow-s", caretIcon: "text-on-tonal" },
    },
    // The fill carries a light ink, so the divider takes it too.
    {
      variant: "filled",
      disabled: false,
      class: {
        caret: "border-on-accent-muted",
        caretIcon: "text-on-accent",
      },
    },
    {
      variant: "filled",
      disabled: true,
      class: { caret: "border-border-muted" },
    },
    {
      variant: "outlined",
      disabled: false,
      class: { caretIcon: "text-sharp" },
    },
    {
      variant: ["tonal", "filled"],
      disabled: true,
      class: { caretIcon: "text-disabled-sharp" },
    },
    {
      variant: "outlined",
      disabled: true,
      class: { caretIcon: "text-disabled-muted" },
    },
  ],
  defaultVariants: { size: "md", variant: "tonal", disabled: false },
});

const caretIconSize: Record<ButtonSize, number> = { sm: 16, md: 20, lg: 24 };

export type SplitButtonVariant = Exclude<
  NonNullable<ButtonProps["variant"]>,
  "soft"
>;

interface SplitButtonBaseProps {
  /** Names the group, the caret and the menu it opens ("Merge method"). */
  menuLabel: string;
  /** Picking an option in the menu selects it; it does not run it. */
  onValueChange?: (value: string) => void;
  /** Runs the selected option, from the main button; or pass `action`. */
  onPress?: (value: string) => void;
  /** The main button's leading icon, whichever option is selected. */
  icon?: SVGIconElement;
  /** Defaults to `tonal`. No `soft`: a text button has no ground to split. */
  variant?: SplitButtonVariant;
  /** Height of both segments, as on `Button`. Defaults to `md`. */
  size?: ButtonSize;
  /**
   * Defaults to `neutral` in the `actions` of a `Message`, else to the
   * inherited accent, or `brand` outside an accent scope.
   */
  accent?: AccentOrNeutral;
  /** Disables both segments. */
  disabled?: boolean;
  /**
   * The main button's state; the caret is disabled while the button ignores
   * presses (`loading`, then just after a `success`), so a running action
   * cannot be swapped.
   */
  state?: ButtonState;
  /** Paces the main button's spinner, as on `Button`. */
  expectedDurationMs?: number;
  /**
   * A promise run with the selected option's value (`useAction`, `Action`),
   * in place of `onPress`, `state` and `expectedDurationMs`.
   */
  action?: ActionHandle<string>;
  /** `SplitButtonOption`s only: they also render as the main button's label. */
  children: ReactNode;
}

// The main button's label is the selected option's, so there is always one,
// and it must name one of the options.
export interface SplitButtonControlledProps extends SplitButtonBaseProps {
  /** Controlled: the `value` of the option the main button shows and runs. */
  value: string;
  defaultValue?: never;
}

export interface SplitButtonUncontrolledProps extends SplitButtonBaseProps {
  value?: never;
  /**
   * The option selected at first, for uncontrolled usage. One of `value` and
   * `defaultValue` is required: the main button always shows an option.
   */
  defaultValue: string;
}

export type SplitButtonProps =
  | SplitButtonControlledProps
  | SplitButtonUncontrolledProps;

/**
 * A button that runs one of several actions, with a caret opening the menu
 * that picks which: the main button always shows and runs the selected one.
 */
export function SplitButton({
  menuLabel,
  value: controlledValue,
  defaultValue,
  onValueChange,
  onPress: onPressProp,
  icon,
  variant = "tonal",
  size = "md",
  accent: accentProp,
  disabled,
  state: stateProp,
  expectedDurationMs: expectedDurationMsProp,
  action,
  children,
}: SplitButtonProps): ReactNode {
  const { onPress, state, expectedDurationMs } = resolveActionProps({
    action,
    onPress: onPressProp,
    state: stateProp,
    expectedDurationMs: expectedDurationMsProp,
  });
  const defaultAccent = useButtonDefaultAccent();
  const accent = useAccentOrInheritedOrBrand(accentProp ?? defaultAccent);
  const [value, onSelect] = useControllableValue({
    value: controlledValue,
    defaultValue,
    onValueChange,
  });
  const labelContext = useMemo<SplitButtonContextValue>(
    () => ({ value, onSelect, slot: "label" }),
    [value, onSelect],
  );
  const menuContext = useMemo<SplitButtonContextValue>(
    () => ({ value, onSelect, slot: "menu" }),
    [value, onSelect],
  );

  const isPending = useButtonStatePending(state);
  const isSettled = state === "success";
  const isCaretDisabled = disabled === true || isPending;
  const styles = splitButtonVariants({
    size,
    variant,
    disabled: isCaretDisabled || isSettled,
  });

  return (
    <View role="group" aria-label={menuLabel} className={styles.group()}>
      <Button
        accent={accent}
        variant={variant}
        size={size}
        icon={icon}
        disabled={disabled}
        state={state}
        expectedDurationMs={expectedDurationMs}
        raised={false}
        // An outer ring would pass under the adjoining segment.
        withFocusVisibleOutline="inset"
        className={styles.main()}
        text={
          <SplitButtonContextProvider value={labelContext}>
            {children}
          </SplitButtonContextProvider>
        }
        onPress={() => {
          if (value !== undefined) onPress?.(value);
        }}
      />
      <Menu
        label={menuLabel}
        render={(trigger) => (
          <PressableBox
            aria-label={menuLabel}
            accent={accent}
            variant={variant}
            disabled={isCaretDisabled}
            // The look of the main button beside it while the success shows.
            settled={isSettled}
            raised={false}
            withFocusVisibleOutline="inset"
            className={styles.caret()}
            {...trigger}
          >
            <MenuCaret
              open={trigger["aria-expanded"]}
              size={caretIconSize[size]}
              className={styles.caretIcon()}
            />
          </PressableBox>
        )}
      >
        <SplitButtonContextProvider value={menuContext}>
          {children}
        </SplitButtonContextProvider>
      </Menu>
    </View>
  );
}
