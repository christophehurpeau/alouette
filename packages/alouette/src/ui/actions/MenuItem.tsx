import { CheckRegularIcon } from "alouette-icons/phosphor-icons/Check";
import { type ReactNode, useEffect, useRef } from "react";
import type { GestureResponderEvent } from "react-native";
import type { Accent } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { useIsApplePlatform } from "../../core/useIsApplePlatform";
import { Kbd } from "../data/Kbd";
import type { KbdKey } from "../data/resolveKbdKey";
import { toAriaKeyShortcuts } from "../data/toAriaKeyShortcuts";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { InteractiveIcon } from "../primitives/InteractiveIcon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { ActionStateSlot } from "./ButtonStateOverlay";
import { useMenuContext } from "./MenuContext";
import { PressableBox, type PressableBoxProps } from "./PressableBox";
import { type ActionHandle, resolveActionProps } from "./useAction";

// An accented item states its nature in the label itself: the row is a plain
// surface until hovered, and the soft variant's fill is a surface tone, so the
// label keeps its accent color throughout.
// The keyboard cursor is the hover fill, on `focus-visible` only: the first row
// takes the focus when the menu opens, and a mouse-opened menu must not light it.
const menuItemVariants = tv({
  slots: {
    frame:
      "flex-row gap-xs rounded-xs px-m min-h-control-md focus-visible:bg-interactive-soft-hover",
    check: "size-[20px]",
    checkIcon: "text-accent",
    icon: "text-muted",
    iconSlot: "size-[20px]",
    label: "flex-1 text-base text-sharp",
    description: "text-sm text-muted",
    // Only where a keyboard is likely: neither on native nor on a touch screen.
    shortcut: "hidden shrink-0 pl-m web:flex web:[@media(hover:none)]:hidden",
    shortcutKey: "",
  },
  variants: {
    accented: {
      true: { icon: "text-accent", label: "text-accent" },
      false: {},
    },
    disabled: {
      true: {
        checkIcon: "text-disabled-muted",
        icon: "text-disabled-muted",
        label: "text-disabled-sharp",
        description: "text-disabled-muted",
        shortcutKey: "text-disabled-muted",
      },
      false: {},
    },
    // The check lines up with the label's first line, above the description.
    // `max-w` keeps a long description from widening the panel, `min-w-full`
    // wins over it where another row already did.
    withDescription: {
      true: {
        frame: "items-start py-xs min-w-full max-w-[360px]",
        check: "mt-[2px]",
        shortcut: "mt-[2px]",
      },
      false: { frame: "items-center" },
    },
  },
  defaultVariants: { accented: false, disabled: false, withDescription: false },
});

export interface MenuItemProps {
  label: string;
  /** What the action does, under the label. */
  description?: string;
  /** Before the label. */
  icon?: SVGIconElement;
  /** Replaces `icon` while the row is hovered, focused or pressed. */
  activeIcon?: SVGIconElement;
  /** Colors the row's label and icon: `danger` for a destructive action. */
  accent?: Accent;
  /**
   * Makes the row one choice of a set (`menuitemradio`), checked or not; the
   * check column is kept on every row of the set so the labels line up.
   */
  checked?: boolean;
  /**
   * Destination. Renders a real `<a href>` on web (native ignores it); expo
   * Router's `<Link asChild>` injects it together with `onPress`.
   */
  href?: string;
  disabled?: boolean;
  /**
   * A promise the row runs instead of `onPress`, from `useAction` or
   * `Action`. The menu stays open while it runs, the spinner in the icon's
   * place (at the end of a row without one), and closes once it resolves; a
   * failure leaves it open, the row showing the failure icon. Not for a row
   * with `href`, which navigates.
   */
  action?: ActionHandle;
  /**
   * The keys that run the action from the page, shown at the end of the row as
   * `Kbd` draws them. Display only: the app binds them. Web only, and not on a
   * touch screen.
   */
  shortcut?: readonly KbdKey[];
  /** Runs on press, then the menu closes. Not called when `action` is given. */
  onPress?: (event: GestureResponderEvent) => void;
}

/**
 * One action of a `Menu`. Pressing it runs `onPress` and closes the menu, or
 * runs `action` and closes it once the promise resolves.
 */
export function MenuItem({
  label,
  description,
  icon,
  activeIcon,
  accent,
  checked,
  href,
  disabled,
  action,
  shortcut,
  onPress: onPressProp,
}: MenuItemProps): ReactNode {
  const { close } = useMenuContext();
  const isApple = useIsApplePlatform();
  // The menu unmounts its items when it closes: an action resolving after
  // that must not close a later opening.
  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);
  const { state, expectedDurationMs } = resolveActionProps({
    action,
    onPress: onPressProp,
  });
  const styles = menuItemVariants({
    accented: accent !== undefined,
    disabled,
    withDescription: description !== undefined,
  });

  const press = (event: GestureResponderEvent): void => {
    if (action === undefined) {
      onPressProp?.(event);
      close();
      return;
    }
    action.press(event, () => {
      if (mountedRef.current) close();
    });
  };

  const labelText = <Text className={styles.label()}>{label}</Text>;
  const iconElement = icon ? (
    <InteractiveIcon
      icon={icon}
      activeIcon={activeIcon}
      disabled={disabled === true}
      size={20}
      className={styles.icon()}
    />
  ) : null;

  return (
    <PressableBox
      variant="soft"
      // The focus follows the pointer over the open menu, and the row's fill
      // shows where the cursor is; an outline would ring every row the mouse
      // crosses.
      withFocusVisibleOutline={false}
      accent={accent}
      className={styles.frame()}
      disabled={disabled}
      // Not disabled while the action runs: a disabled row would drop the
      // focus out of the menu, and `action` ignores the presses meanwhile.
      aria-busy={state === "loading"}
      // Spread, not written as props: react-native's Pressable types have no
      // href, while react-native-web forwards it as a real anchor.
      {...{
        // `menuitemradio` is missing from react-native's Role union;
        // react-native-web forwards it.
        role: (checked === undefined
          ? "menuitem"
          : "menuitemradio") as PressableBoxProps["role"],
        "aria-checked": checked,
        // The keys are hidden from the name of the item, and told here.
        "aria-keyshortcuts": shortcut
          ? toAriaKeyShortcuts(shortcut, isApple)
          : undefined,
        // A disabled Pressable never sees the press, so dropping the href is
        // the only thing that stops the browser from following the link anyway.
        href: disabled === true ? undefined : href,
        "aria-disabled": disabled === true,
        onPress: press,
      }}
    >
      {checked === undefined ? null : (
        <View className={styles.check()}>
          {checked ? (
            <Icon
              icon={<CheckRegularIcon />}
              size={20}
              className={styles.checkIcon()}
            />
          ) : null}
        </View>
      )}
      {icon && action !== undefined ? (
        <ActionStateSlot
          state={state}
          expectedDurationMs={expectedDurationMs}
          className={styles.iconSlot()}
          terminalIconSize={20}
        >
          {iconElement}
        </ActionStateSlot>
      ) : (
        iconElement
      )}
      {description === undefined ? (
        labelText
      ) : (
        <View className="flex-1 gap-xxs">
          {labelText}
          <Text className={styles.description()}>{description}</Text>
        </View>
      )}
      {icon || action === undefined ? null : (
        <ActionStateSlot
          state={state}
          expectedDurationMs={expectedDurationMs}
          className={styles.iconSlot()}
          terminalIconSize={20}
        />
      )}
      {shortcut ? (
        <View aria-hidden className={styles.shortcut()}>
          <Text className="text-sm">
            <Kbd keys={shortcut} className={styles.shortcutKey()} />
          </Text>
        </View>
      ) : null}
    </PressableBox>
  );
}
