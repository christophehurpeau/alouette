import { type ReactNode, useId } from "react";
import { tv } from "../../core/tv";
import { PressableBox } from "../actions/PressableBox";
import { DefaultAccentScope } from "../containers/DefaultAccentScope";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { RadioIndicator } from "../selection/RadioIndicator";
import { SelectionAccentScope } from "../selection/SelectionAccentScope";
import { useRadioCardGroupAppearance } from "./RadioCardGroup";
import { useRadioContext } from "./RadioContext";

// Every card is the group's PressableBox material (`tonal` or `outlined`) and
// selection only swaps the accent: the selected card keeps it, the others take
// the neutral theme. Every rest/hover/focus/press color comes from the shared
// interactive tokens — only the foreground follows the material.
const radioCardVariants = tv({
  slots: {
    frame: "flex-row gap-m rounded-sm p-m min-h-control-md",
    icon: "",
    label: "font-body-bold text-base",
    description: "text-sm",
  },
  variants: {
    // In a wrapping group the cards share each row instead of sizing to text,
    // and the icon and the indicator hold the card's top corners.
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
  // The material's inks are enabled-only: without tailwind-merge, the
  // stylesheet order would let them win over the disabled ones, and a disabled
  // selected card would keep the accent's.
  compoundVariants: [
    {
      variant: "tonal",
      disabled: false,
      class: { icon: "text-on-tonal", label: "text-on-tonal" },
    },
    // `muted` is too dim for an accented tonal ground: the selected card's
    // description takes the label's ink.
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

export interface RadioCardProps {
  /** The group's `value` once this card is selected. */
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

export function RadioCard({
  value,
  label,
  description,
  icon,
  disabled,
  className,
  "aria-describedby": ariaDescribedby,
}: RadioCardProps): ReactNode {
  const {
    value: selectedValue,
    onSelect,
    disabled: groupDisabled,
  } = useRadioContext();
  const { layout, variant } = useRadioCardGroupAppearance();
  const selected = selectedValue === value;
  const isDisabled = disabled === true || groupDisabled === true;
  const styles = radioCardVariants({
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
          role="radio"
          aria-checked={selected}
          aria-disabled={isDisabled}
          aria-label={label}
          {...describedByProps}
          disabled={isDisabled}
          className={styles.frame({ className })}
          onPress={() => {
            onSelect(value);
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
          <RadioIndicator
            selected={selected}
            disabledInk="sharp"
            disabled={isDisabled}
          />
        </PressableBox>
      </SelectionAccentScope>
    </DefaultAccentScope>
  );
}
