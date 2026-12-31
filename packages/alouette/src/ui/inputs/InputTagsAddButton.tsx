import { PlusRegularIcon } from "alouette-icons/phosphor-icons/Plus";
import type { ComponentRef, ReactNode, Ref } from "react";
import type { View as RNView } from "react-native";
import { tv } from "../../core/tv";
import { PressableBox, type PressableBoxProps } from "../actions/PressableBox";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";

// The size of a tag, dashed as the place of the next one. Its target is as high
// as a control: `hitSlop` on native, a pseudo-element on web.
const addButtonVariants = tv({
  slots: {
    button: [
      "flex-row items-center gap-xxs min-h-control-chip rounded-full border-dashed bg-transparent pl-xs pr-sm",
      "web:overflow-visible web:before:absolute web:before:inset-x-0 web:before:inset-y-[calc((var(--spacing-control-chip)-var(--spacing-control-md))/2)]",
    ].join(" "),
    ink: "",
  },
  variants: {
    disabled: {
      true: { ink: "text-disabled-sharp" },
      false: { ink: "text-sharp" },
    },
  },
});

export interface InputTagsAddButtonProps extends Pick<
  PressableBoxProps,
  "aria-describedby" | "forceStyle"
> {
  ref: Ref<ComponentRef<typeof RNView>>;
  label: string;
  disabled: boolean;
  onPress: () => void;
}

/** Opens the input of an `inline` `InputTags`, after its last tag. */
export function InputTagsAddButton({
  label,
  disabled,
  ...pressableProps
}: InputTagsAddButtonProps): ReactNode {
  const styles = addButtonVariants({ disabled });
  return (
    <PressableBox
      {...pressableProps}
      variant="outlined"
      accent="neutral"
      disabled={disabled}
      hitSlop={{ top: 6, bottom: 6 }}
      className={styles.button()}
    >
      <Icon icon={<PlusRegularIcon />} size={14} className={styles.ink()} />
      <Text className={styles.ink({ className: "text-sm" })}>{label}</Text>
    </PressableBox>
  );
}
