import { CaretRightRegularIcon } from "alouette-icons/phosphor-icons/CaretRight";
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import { View } from "react-native";
import { tv } from "../../core/tv";
import { twMerge } from "../../core/twMerge";
import { boxBaseClasses } from "../containers/Box";
import { Icon } from "../primitives/Icon";
import { ActionStateSlot } from "./ButtonStateOverlay";
import { PressableBox, type PressableBoxProps } from "./PressableBox";
import { type ActionHandle, resolveActionProps } from "./useAction";

const pressableListItemVariants = tv({
  slots: {
    // No outer margin: the row lines up with whatever surrounds it, and the
    // list holding it spaces its rows (`gap-xs`).
    row: "flex-row items-center justify-between rounded-sm px-m py-m",
    content: "flex-1",
    actions: "flex-row items-center flex-wrap gap-xs mt-xs",
    caretContainer: "justify-center",
    caretSlot: "size-[18px]",
    caret: "",
    // The room `trailing` takes in the row, which it is laid over rather than
    // nested in: a button inside the row's own is invalid markup.
    trailingSpace: "w-control-md mr-xxs shrink-0",
    // From the row's end: its `px-m`, then the 18px caret and the 4px gap.
    trailing:
      "absolute inset-y-0 right-m mr-[22px] w-control-md items-center justify-center",
  },
  variants: {
    variant: {
      tonal: { caret: "text-on-tonal" },
      filled: { caret: "text-on-accent-muted" },
      outlined: { caret: "text-muted" },
    },
    disabled: {
      true: { caret: "text-disabled-muted" },
      false: {},
    },
  },
  defaultVariants: { variant: "tonal", disabled: false },
});

export interface PressableListItemProps {
  /**
   * `tonal` (the default) is a raised card, `filled` the accent's own fill,
   * `outlined` a bordered card.
   */
  variant?: Exclude<PressableBoxProps["variant"], "soft">;
  /** Accent of the row. Defaults to the inherited one. */
  accent?: PressableBoxProps["accent"];
  /** Defaults to `link` when `href` is set and `button` otherwise. */
  role?: PressableBoxProps["role"];
  /** With `trailing`, for the margins and the width only: the row's padding places the control. */
  className?: string;
  /**
   * Names the row. Without it the row is announced by its contents (every
   * label, badge and date it holds, in one breath), so a row carrying more than
   * a title needs one ("Open Add dark mode").
   */
  "aria-label"?: string;
  /**
   * Destination, making the row a real `<a>` on web (cmd-click, middle-click,
   * a visible target in the status bar); native ignores it and routes from
   * `onPress`, which expo Router's `<Link asChild>` injects alongside it.
   *
   * Only for a row that holds no link of its own: `actions`, and any link in
   * `children`, would then nest inside the anchor, which is invalid HTML and
   * loses the inner link to assistive tech. Such a row stays a `button`.
   */
  href?: string;
  children: ReactNode;
  /**
   * Buttons pinned to the bottom end of the row. They are nested pressables:
   * each one takes the press for itself and the row's `onPress` does not fire,
   * so give every action its own handler.
   *
   * Same nesting caveat as `href`, from the other side: react-native-web turns
   * `role="button"` into a real `<button>`, so an action nests a `<button>` in
   * the row's own one. Pass a `role` the DOM does not map to an element
   * (`"menuitem"` in a menu, `"listitem"` in a list that owns the keyboard) for
   * a row that must stay valid markup.
   */
  actions?: ReactNode;
  /**
   * One icon-only control before the caret, an `IconButton` or the `Menu` it
   * opens: `<IconButton accent="neutral" variant="soft">`. It is laid over the
   * row and not nested in it, so it is its own Tab stop, takes its own press,
   * and is valid beside an `href`. Several actions go in the `Menu`. Not on a
   * `filled` row, whose ground the neutral glyph does not read on.
   */
  trailing?: ReactNode;
  /**
   * A promise the row runs instead of `onPress`, from `useAction` or
   * `Action`: the spinner, then the outcome, take the caret's place, and a
   * press does nothing meanwhile. The row is not disabled, so it keeps the
   * focus. Not for a row with `href`, which navigates.
   */
  action?: ActionHandle;
  /**
   * Takes the row out of the tab order and ignores presses, with the disabled
   * look; a link row drops its `href`, which nothing would cancel.
   */
  disabled?: boolean;
  /**
   * What the press runs, unless `action` does. A row with neither does nothing,
   * but for an `href` on web.
   */
  onPress?: (event: GestureResponderEvent) => void;
  /** Set by a `ContextMenu` on native, where it replaces the row's press. */
  onLongPress?: PressableBoxProps["onLongPress"];
  ref?: PressableBoxProps["ref"];
}

export function PressableListItem({
  variant = "tonal",
  role,
  accent,
  className,
  "aria-label": ariaLabel,
  href,
  children,
  actions,
  trailing,
  action,
  disabled = false,
  onPress: onPressProp,
  onLongPress,
  ref,
}: PressableListItemProps): ReactNode {
  const { onPress, state, expectedDurationMs } = resolveActionProps({
    action,
    onPress: onPressProp,
  });
  const styles = pressableListItemVariants({ variant, disabled });
  const caret = (
    <Icon
      className={styles.caret()}
      icon={<CaretRightRegularIcon />}
      size={18}
    />
  );
  const row = (
    <PressableBox
      ref={ref}
      variant={variant}
      // Still a link once disabled, its href dropped.
      role={role ?? (href === undefined ? undefined : "link")}
      accent={accent}
      aria-label={ariaLabel}
      // A disabled Pressable never sees the press that would cancel the
      // navigation, so the href has to go with it.
      href={disabled ? undefined : href}
      disabled={disabled}
      className={styles.row(trailing ? undefined : { className })}
      aria-busy={state === "loading"}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      <View className={styles.content()}>
        {children}
        {actions ? <View className={styles.actions()}>{actions}</View> : null}
      </View>
      {trailing ? <View className={styles.trailingSpace()} /> : null}
      <View className={styles.caretContainer()}>
        {action === undefined ? (
          caret
        ) : (
          <ActionStateSlot
            state={state}
            expectedDurationMs={expectedDurationMs}
            className={styles.caretSlot()}
            terminalIconSize={18}
          >
            {caret}
          </ActionStateSlot>
        )}
      </View>
    </PressableBox>
  );
  if (!trailing) return row;
  return (
    <View className={twMerge(boxBaseClasses, className)}>
      {row}
      <View className={styles.trailing()} pointerEvents="box-none">
        {trailing}
      </View>
    </View>
  );
}
