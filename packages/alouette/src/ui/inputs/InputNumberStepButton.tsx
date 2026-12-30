import type { ReactNode } from "react";
import { Platform } from "react-native";
import type { PressableProps as WebPressableProps } from "react-native-web";
import { tv } from "../../core/tv";
import { InteractiveBox } from "../containers/Box";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { View } from "../primitives/View";

// The pressable fills the field's slot, a `control-md` square, and the soft
// ground is a chip inset in it, clear of the field's border.
const stepButtonVariants = tv({
  slots: {
    button: "group w-control-md h-control-md p-xxs",
    chip: "h-full w-full flex-center rounded-full transition-[background-color] duration-fast ease-standard group-focus-visible:focus-ring",
    icon: "",
  },
  variants: {
    disabled: {
      true: { chip: "bg-transparent", icon: "text-form-disabled-text" },
      false: {
        chip: "bg-interactive-soft-pressable group-hover:bg-interactive-soft-hover group-active:bg-interactive-soft-active",
        icon: "text-sharp transition-colors duration-fast group-hover:text-accent group-focus-visible:text-accent group-active:text-accent",
      },
    },
  },
});

// Web only: the field is the one Tab stop and its arrow keys do what the
// buttons do, so a press leaves the focus where it is. Native keeps the button
// focusable: an external keyboard has no arrow keys on a native field.
const webFocusProps: Pick<WebPressableProps, "onMouseDown" | "tabIndex"> =
  Platform.OS === "web"
    ? {
        tabIndex: -1,
        onMouseDown: (event) => {
          event.preventDefault();
        },
      }
    : {};

export interface InputNumberStepButtonProps {
  icon: SVGIconElement;
  "aria-label": string;
  disabled: boolean;
  onPress: () => void;
}

export function InputNumberStepButton({
  icon,
  disabled,
  ...props
}: InputNumberStepButtonProps): ReactNode {
  const styles = stepButtonVariants({ disabled });
  return (
    <InteractiveBox
      role="button"
      withFocusVisibleOutline={false}
      disabled={disabled}
      className={styles.button()}
      {...webFocusProps}
      {...props}
    >
      <View className={styles.chip()}>
        <Icon icon={icon} size={20} className={styles.icon()} />
      </View>
    </InteractiveBox>
  );
}
