import {
  InteractiveIcon,
  PressableBox,
  type SVGIconElement,
  Text,
  View,
  tv,
} from "alouette";
import type { ReactNode, Ref } from "react";
import type { PressableElement } from "./moveFocusTo";

const dropzoneVariants = tv({
  slots: {
    zone: "rounded-sm border-dashed px-m py-l",
    // Inert on web: the drag is then tracked on the zone alone, which its
    // content would otherwise leave and enter at each of its edges.
    content: "items-center gap-xs web:pointer-events-none",
    icon: "",
    choose: "text-center font-body-bold text-base",
    drop: "text-center text-base pointer-coarse:hidden",
  },
  variants: {
    dragging: {
      true: { zone: "border-accent bg-interactive-soft-hover" },
      false: {},
    },
    inactive: {
      true: {
        icon: "text-disabled-muted",
        choose: "text-disabled-sharp",
        drop: "text-disabled-sharp",
      },
      false: { icon: "text-accent", choose: "text-accent" },
    },
  },
});

export interface DropzoneProps {
  ref: Ref<PressableElement>;
  icon: SVGIconElement;
  /** Replaces `icon` on interaction, and while files are held over the zone. */
  activeIcon: SVGIconElement;
  label: string;
  /** Follows `label`, for a mouse: a touch screen has nothing to drop. */
  dropLabel?: string;
  dragging: boolean;
  disabled: boolean;
  /** Ignores presses but keeps the focus: the zone is full, or its picker open. */
  pending: boolean;
  busy: boolean;
  onPress: () => void;
  "aria-describedby"?: string;
}

/** Pressed to open the picker; files are dropped on it where there are some. */
export function Dropzone({
  ref,
  icon,
  activeIcon,
  label,
  dropLabel,
  dragging,
  disabled,
  pending,
  busy,
  onPress,
  "aria-describedby": ariaDescribedby,
}: DropzoneProps): ReactNode {
  const inactive = disabled || pending;
  const styles = dropzoneVariants({ dragging, inactive });
  return (
    <PressableBox
      ref={ref}
      variant="outlined"
      disabled={disabled}
      pending={pending}
      aria-busy={busy}
      aria-describedby={ariaDescribedby}
      className={styles.zone()}
      onPress={onPress}
    >
      <View className={styles.content()}>
        <InteractiveIcon
          icon={icon}
          activeIcon={activeIcon}
          active={dragging}
          disabled={inactive}
          size={28}
          className={styles.icon()}
        />
        {/* Two texts, so a narrow zone breaks between them. */}
        <View className="flex-row flex-wrap justify-center gap-x-xxs">
          <Text className={styles.choose()}>{label}</Text>
          {dropLabel === undefined ? null : (
            <Text className={styles.drop()}>{dropLabel}</Text>
          )}
        </View>
      </View>
    </PressableBox>
  );
}
