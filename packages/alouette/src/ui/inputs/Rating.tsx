import {
  StarDuotoneIcon,
  StarFillIcon,
  StarRegularIcon,
} from "alouette-icons/phosphor-icons/Star";
import type { ReactNode } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { useControllableNullable } from "../../core/useControllableNullable";
import { InteractiveBox } from "../containers/Box";
import { StableAccentScope } from "../containers/StableAccentScope";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";
import type { SelectionFieldProps } from "../selection/SelectionContext";
import { useRovingFocus } from "../selection/useRovingFocus";
import { listStars } from "./ratingValue";

// The outlined star always shows, and two layers fade in over it: `checked`,
// the filled star of the value, and `preview`, the duotone one of what a press
// would give. The preview reaches the stars before the hovered one in CSS: a
// star is previewed when it, or a later sibling (`:has(~ :hover)`), is hovered,
// and a star of the value empties when an earlier sibling is. So the two
// `selected` branches never fight over one star, and no star re-renders. The
// sibling selectors sit behind `hover: hover`, as Tailwind's own `hover:` does:
// a touch screen keeps `:hover` on the last star tapped. Native, which has
// neither, previews the pressed star alone.
const ratingVariants = tv({
  slots: {
    group: "flex-row flex-wrap self-start",
    // The target is as large as a control, the star in it is not: the ring
    // goes on the star, where it stays clear of the neighbors.
    item: "group flex-center min-h-control-md min-w-control-md",
    star: "rounded-xs group-focus-visible:focus-ring",
    preview: "absolute inset-0 opacity-0",
    checked: "absolute inset-0",
    ink: "",
  },
  variants: {
    selected: {
      true: { checked: "opacity-100" },
      false: { checked: "opacity-0" },
    },
    disabled: {
      true: { ink: "text-disabled-muted" },
      false: {
        star: "group-active:translate-y-px",
        preview: "transition-opacity duration-fast ease-standard",
        checked: "transition-opacity duration-fast ease-standard",
        // Native resolves only the first `text-*` class.
        ink: "text-interactive-pressable transition-colors duration-fast group-hover:text-interactive-hover group-active:text-interactive-active",
      },
    },
  },
  compoundVariants: [
    {
      selected: true,
      disabled: false,
      class: {
        checked: "[@media(hover:hover)]:group-[:hover~&]:opacity-0",
      },
    },
    {
      selected: false,
      disabled: false,
      class: {
        preview:
          "group-hover:opacity-100 group-active:opacity-100 [@media(hover:hover)]:group-has-[~:hover]:opacity-100",
      },
    },
  ],
});

const starSize = 28;

function isScore(value: number | null | undefined): value is number {
  return typeof value === "number" && value > 0;
}

function getDefaultItemLabel(value: number, max: number): string {
  return `${value} of ${max}`;
}

interface RatingStarProps {
  label: string;
  /** This star is the value. */
  checked: boolean;
  /** This star is the value or below it. */
  selected: boolean;
  disabled: boolean;
  onPress: () => void;
}

function RatingStar({
  label,
  checked,
  selected,
  disabled,
  onPress,
}: RatingStarProps): ReactNode {
  const styles = ratingVariants({ selected, disabled });
  const ink = styles.ink();
  return (
    <InteractiveBox
      withFocusVisibleOutline={false}
      withPressEffect={false}
      role="radio"
      aria-checked={checked}
      aria-disabled={disabled}
      aria-label={label}
      disabled={disabled}
      className={styles.item()}
      onPress={onPress}
    >
      <View className={styles.star()}>
        <Icon icon={<StarRegularIcon />} size={starSize} className={ink} />
        <View className={styles.preview()}>
          <Icon icon={<StarDuotoneIcon />} size={starSize} className={ink} />
        </View>
        <View className={styles.checked()}>
          <Icon icon={<StarFillIcon />} size={starSize} className={ink} />
        </View>
      </View>
    </InteractiveBox>
  );
}

export interface RatingProps extends SelectionFieldProps {
  /** Controlled score, a whole number of stars. `null` is no score yet. */
  value?: number | null;
  /** Initial score for uncontrolled usage. */
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  /** Number of stars. Defaults to 5, which fits a phone on one line. */
  max?: number;
  /** Pressing the current score again clears it to `null`. */
  allowClear?: boolean;
  /** The accessible name of each star. Defaults to "3 of 5". */
  getItemLabel?: (value: number, max: number) => string;
  accent?: Accent;
  disabled?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

/**
 * Asks for a score out of `max`, as a row of stars. To show one that cannot be
 * changed, an average for instance, use `RatingDisplay`.
 */
export function Rating({
  value: controlledValue,
  defaultValue,
  onValueChange,
  max = 5,
  allowClear = false,
  getItemLabel = getDefaultItemLabel,
  accent,
  disabled = false,
  invalid,
  ...props
}: RatingProps): ReactNode {
  const [value, setValue] = useControllableNullable({
    value: controlledValue,
    defaultValue,
    onValueChange,
    isValid: isScore,
  });
  const resolvedAccent = useAccentOrInheritedOrBrand(accent);
  const rovingFocusRef = useRovingFocus("radio");
  const ariaInvalidProps = { "aria-invalid": invalid === true };

  // Stable: `invalid` toggles while the form is edited, and a plain
  // AccentScope would remount the stars (and drop their focus) with it.
  return (
    <StableAccentScope accent={invalid ? "danger" : resolvedAccent}>
      <View
        ref={rovingFocusRef}
        role="radiogroup"
        className={ratingVariants().group()}
        {...ariaInvalidProps}
        {...props}
      >
        {listStars(max).map((star) => (
          <RatingStar
            key={star}
            label={getItemLabel(star, max)}
            checked={value === star}
            selected={value !== null && star <= value}
            disabled={disabled}
            onPress={() => {
              setValue(allowClear && value === star ? null : star);
            }}
          />
        ))}
      </View>
    </StableAccentScope>
  );
}
