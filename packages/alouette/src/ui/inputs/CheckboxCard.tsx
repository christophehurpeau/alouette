import { type ReactNode, useId } from "react";
import { tv } from "../../core/tv";
import { PressableBox } from "../actions/PressableBox";
import { DefaultAccentScope } from "../containers/DefaultAccentScope";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { CheckboxIndicator } from "../selection/CheckboxIndicator";
import { SelectionAccentScope } from "../selection/SelectionAccentScope";
import { useCheckboxCardGroupAppearance } from "./CheckboxCardGroup";
import { useCheckboxContext } from "./CheckboxContext";

// Same material as RadioCard: every card is the group's PressableBox variant,
// a checked card keeps the accent and an unchecked one takes the neutral theme.
const checkboxCardVariants = tv({
  slots: {
    frame: "flex-row gap-m rounded-sm p-m min-h-control-md",
    icon: "",
    label: "font-body-bold text-base",
    description: "text-sm",
  },
  variants: {
    layout: {
      list: { frame: "items-center" },
      stack: { frame: "items-start grow shrink basis-[240px]" },
    },
    variant: { tonal: {}, outlined: {} },
    selected: { true: {}, false: {} },
    disabled: {
      // One ink for all: `disabled-muted` is lost on both grounds in dark mode.
      true: {
        icon: "text-disabled-sharp",
        label: "text-disabled-sharp",
        description: "text-disabled-sharp",
      },
      false: {},
    },
  },
  // Same as RadioCard: the material's inks are enabled-only, so a disabled
  // checked card does not keep the accent's; `muted` is too dim for a checked
  // tonal card's accented ground.
  compoundVariants: [
    {
      variant: "tonal",
      disabled: false,
      class: { icon: "text-on-tonal", label: "text-on-tonal" },
    },
    {
      variant: "tonal",
      selected: true,
      disabled: false,
      class: { description: "text-on-tonal" },
    },
    {
      variant: "tonal",
      selected: false,
      disabled: false,
      class: { description: "text-muted" },
    },
    {
      variant: "outlined",
      disabled: false,
      class: {
        icon: "text-muted",
        label: "text-sharp",
        description: "text-muted",
      },
    },
  ],
});

export interface CheckboxCardProps {
  /** Identifies the card in the group's `values`. */
  value: string;
  /** Title of the card, and its accessible name. */
  label: string;
  /** Muted text under the label, which also describes the card. */
  description?: string;
  /** Before the texts. */
  icon?: SVGIconElement;
  disabled?: boolean;
  className?: string;
  /**
   * Describes the card beyond its own `description`, which it is already
   * described by. Untyped by react-native: react-native-web forwards it,
   * native ignores it.
   */
  "aria-describedby"?: string;
}

export function CheckboxCard({
  value,
  label,
  description,
  icon,
  disabled,
  className,
  "aria-describedby": ariaDescribedby,
}: CheckboxCardProps): ReactNode {
  const { values, onToggle, disabled: groupDisabled } = useCheckboxContext();
  const { layout, variant } = useCheckboxCardGroupAppearance();
  const selected = values.includes(value);
  const isDisabled = disabled === true || groupDisabled === true;
  const styles = checkboxCardVariants({
    layout,
    variant,
    selected,
    disabled: isDisabled,
  });

  const descriptionId = useId();
  // The label names the card, so the description would go unread without it:
  // the card's own content is presentational under its role.
  const describedByProps = {
    "aria-describedby":
      [ariaDescribedby, description ? descriptionId : undefined]
        .filter(Boolean)
        .join(" ") || undefined,
  };

  return (
    <DefaultAccentScope>
      <SelectionAccentScope selected={selected}>
        <PressableBox
          variant={variant}
          role="checkbox"
          aria-checked={selected}
          aria-disabled={isDisabled}
          aria-label={label}
          {...describedByProps}
          disabled={isDisabled}
          className={styles.frame({ className })}
          onPress={() => {
            onToggle(value);
          }}
        >
          {icon ? (
            <View className="self-start">
              <Icon icon={icon} size={24} className={styles.icon()} />
            </View>
          ) : null}
          <View className="flex-1 gap-xxs">
            <Text className={styles.label()}>{label}</Text>
            {description ? (
              <Text nativeID={descriptionId} className={styles.description()}>
                {description}
              </Text>
            ) : null}
          </View>
          <CheckboxIndicator
            selected={selected}
            disabledInk="sharp"
            disabled={isDisabled}
          />
        </PressableBox>
      </SelectionAccentScope>
    </DefaultAccentScope>
  );
}
