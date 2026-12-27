import { XRegularIcon } from "alouette-icons/phosphor-icons/X";
import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { Box, InteractiveBox } from "../containers/Box";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";

// frame: as high as a control around a shorter chip, so the remove button keeps
// a full tap target. Its negative margins are the borders of the field, whose
// single line of chips is then as high as an `InputText`.
// The rest of the line of a long one is for the caret after it.
// remove: that target, over the end of the chip; the disc in it is what shows.
const inputTagVariants = tv({
  slots: {
    frame:
      "relative flex-row items-center max-w-[85%] min-h-control-md -my-px web:cursor-default",
    chip: "shrink flex-row items-center min-h-control-chip rounded-full border pl-sm pr-[32px]",
    label: "shrink min-w-0 text-sm",
    remove:
      "group absolute inset-y-0 right-0 w-control-md items-end justify-center pr-xxs",
    disc: "flex-center size-[24px] rounded-full",
    glyph: "",
  },
  variants: {
    disabled: {
      true: {
        chip: "bg-interactive-tonal-disabled border-interactive-outlined-disabled",
        label: "text-form-disabled-text",
        glyph: "text-form-disabled-text",
      },
      false: {
        chip: "bg-surface border-border-muted",
        label: "text-sharp",
        disc: "transition-colors duration-fast ease-standard bg-interactive-soft-pressable group-hover:bg-interactive-soft-hover group-active:bg-interactive-soft-active group-focus-visible:focus-ring-inset",
        glyph: "text-sharp",
      },
    },
  },
});

export interface InputTagProps {
  label: string;
  onRemove: () => void;
  disabled: boolean;
  /** aria-label of the remove button, given the `label`. */
  removeLabel: (label: string) => string;
}

/**
 * A value of `InputTags`. Internal and minimal: it draws a chip and nothing
 * else, the field reading the remove buttons off its list, so a public tag
 * component can take its place.
 */
export function InputTag({
  label,
  onRemove,
  disabled,
  removeLabel,
}: InputTagProps): ReactNode {
  const styles = inputTagVariants({ disabled });
  return (
    // Neutral: a value is not in error because the field is.
    <Box accent="neutral" role="listitem" className={styles.frame()}>
      <View className={styles.chip()}>
        <Text numberOfLines={1} className={styles.label()}>
          {label}
        </Text>
      </View>
      <InteractiveBox
        role="button"
        aria-label={removeLabel(label)}
        disabled={disabled}
        // The disc draws the ring, around what is visible.
        withFocusVisibleOutline={false}
        className={styles.remove()}
        onPress={() => {
          onRemove();
        }}
      >
        <View className={styles.disc()}>
          <Icon icon={<XRegularIcon />} size={14} className={styles.glyph()} />
        </View>
      </InteractiveBox>
    </Box>
  );
}
