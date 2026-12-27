import { Children, type ReactNode, isValidElement, useMemo } from "react";
import { tv } from "../../core/tv";
import { twMerge } from "../../core/twMerge";
import { CountText } from "../primitives/CountText";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import {
  AvatarGroupContext,
  type AvatarGroupContextValue,
} from "./AvatarGroupContext";
import { avatarVariants } from "./avatarVariants";

// Each item covers the one before it, in the order of the tree: what both web
// and native paint without a `z-index`.
// ring: behind the avatar and out of the flow, so the group is exactly as high
// as an avatar and its two ends line up with what is around it. It follows the
// ground's own transition (`surface`, a pressable).
const avatarGroupVariants = tv({
  slots: {
    item: "shrink-0",
    ring: "absolute inset-[-2px] bg-surface transition-colors duration-fast ease-standard",
  },
  variants: {
    size: { sm: {}, md: {}, lg: {} },
    shape: {
      circle: { ring: "rounded-full" },
      // The avatar's 8px, plus the ring.
      square: { ring: "rounded-[10px]" },
    },
    overlapping: { true: {}, false: {} },
  },
  // An avatar hides 2px more of the one before it than it overlaps, its ring:
  // the `covered` margins of `avatarVariants` hold the sums.
  compoundVariants: [
    { size: "sm", overlapping: true, class: { item: "ml-[-3px]" } },
    { size: "md", overlapping: true, class: { item: "ml-[-3px]" } },
    { size: "lg", overlapping: true, class: { item: "ml-[-6px]" } },
  ],
});

export interface AvatarGroupProps {
  /** Names the group for assistive tech: "Reviewers". */
  "aria-label": string;
  /** The `Avatar`s, each a direct child (or an array of them). */
  children: ReactNode;
  /** The most avatars shown before the rest folds into "+N". Unset, all are. */
  max?: number;
  /**
   * How many people there are, when only the first ones are loaded: "+N" counts
   * the others too. Defaults to the number of children.
   */
  total?: number;
  /** Size of every avatar of the group, over their own. */
  size?: AvatarGroupContextValue["size"];
  /** Shape of every avatar of the group, over their own. */
  shape?: AvatarGroupContextValue["shape"];
  /**
   * The ground behind the group, as a `bg-*` class: the ring separating two
   * avatars is painted with it. Defaults to `bg-surface`; `bg-screen` on the
   * page, `bg-highlight` in a `Modal`.
   */
  ringClassName?: string;
  /** Accessible name of "+N". Defaults to "3 more". */
  overflowLabel?: (count: number) => string;
  className?: string;
}

interface AvatarGroupItemProps extends AvatarGroupContextValue {
  overlapping: boolean;
  ringClassName: string | undefined;
  children: ReactNode;
}

function AvatarGroupItem({
  size,
  shape,
  covered,
  overlapping,
  ringClassName,
  children,
}: AvatarGroupItemProps): ReactNode {
  const contextValue = useMemo(
    () => ({ size, shape, covered }),
    [size, shape, covered],
  );
  const styles = avatarGroupVariants({ size, shape, overlapping });
  return (
    <View className={styles.item()}>
      <View className={styles.ring({ className: ringClassName })} />
      <AvatarGroupContext value={contextValue}>{children}</AvatarGroupContext>
    </View>
  );
}

/**
 * Several people as overlapping avatars, the ones past `max` counted in a last
 * "+N". Display-only: to open the whole list, put the group in a `PressableBox`.
 */
export function AvatarGroup({
  "aria-label": ariaLabel,
  children,
  max = Infinity,
  total = 0,
  size = "md",
  shape = "circle",
  ringClassName,
  overflowLabel = (count) => `${count} more`,
  className,
}: AvatarGroupProps): ReactNode {
  const avatars = Children.toArray(children).filter(isValidElement);
  const shownAvatars = avatars.slice(0, max);
  const overflowCount = Math.max(total, avatars.length) - shownAvatars.length;
  const styles = avatarVariants({ size, shape });

  return (
    <View
      role="group"
      aria-label={ariaLabel}
      className={twMerge("flex-row", className)}
    >
      {shownAvatars.map((avatar, index) => (
        <AvatarGroupItem
          key={avatar.key}
          size={size}
          shape={shape}
          covered={index < shownAvatars.length - 1 || overflowCount > 0}
          overlapping={index > 0}
          ringClassName={ringClassName}
        >
          {avatar}
        </AvatarGroupItem>
      ))}
      {overflowCount > 0 ? (
        <AvatarGroupItem
          size={size}
          shape={shape}
          covered={false}
          overlapping={shownAvatars.length > 0}
          ringClassName={ringClassName}
        >
          <View
            role="img"
            aria-label={overflowLabel(overflowCount)}
            className={styles.overflow()}
          >
            <Text aria-hidden className={styles.overflowLabel()}>
              +
            </Text>
            <CountText
              aria-hidden
              count={overflowCount}
              className={styles.overflowLabel()}
            />
          </View>
        </AvatarGroupItem>
      ) : null}
    </View>
  );
}
