import type { ReactNode } from "react";
import type { VariantProps } from "tailwind-variants";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { Box } from "../containers/Box";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";

const avatarVariants = tv({
  slots: {
    frame: "flex-center shrink-0 overflow-hidden",
    label: "font-body-bold text-trim-cap",
    icon: "",
  },
  variants: {
    size: {
      sm: { frame: "size-[28px]", label: "text-xs" },
      md: { frame: "size-[32px]", label: "text-sm" },
      lg: { frame: "size-[40px]", label: "text-base" },
    },
    shape: {
      circle: { frame: "rounded-full" },
      square: { frame: "rounded-xs" },
    },
    variant: {
      solid: {
        frame: "bg-emphasis",
        label: "text-on-emphasis",
        icon: "text-on-emphasis",
      },
      enabled: {
        frame: "bg-enabled",
        label: "text-on-accent",
        icon: "text-on-accent",
      },
    },
    // The accent disc would show through a picture with a transparent ground.
    pictured: {
      true: { frame: "bg-transparent" },
      false: {},
    },
  },
  defaultVariants: {
    size: "md",
    shape: "circle",
    variant: "solid",
  },
});

type AvatarVariantProps = Pick<
  VariantProps<typeof avatarVariants>,
  "shape" | "size" | "variant"
>;

const avatarIconSize = { sm: 16, md: 18, lg: 22 };

function initialsFromName(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.slice(0, 1))
    .join("")
    .toUpperCase();
}

export interface AvatarProps extends AvatarVariantProps {
  /**
   * Rendered as up to two initials, unless {@link icon} or {@link image}
   * replaces them. Names the avatar for assistive tech, which announces it as
   * an image; without it, the avatar is decorative.
   */
  name?: string;
  icon?: SVGIconElement;
  /**
   * An `AvatarImage`, the picture of the person or account, in place of the
   * initials or the icon: leave it out when there is none.
   */
  image?: ReactNode;
  /** Accent of the disc. Defaults to the inherited accent, or `brand` outside
   * an accent scope. */
  accent?: AccentOrNeutral;
  className?: string;
}

/**
 * Accent disc standing for a person or an account: their picture, their
 * initials, or an icon. `shape="square"` stands for a group (a team, an
 * organisation) among people.
 * Display-only — a pressable one is a `PressableBox` wrapped around it.
 */
export function Avatar({
  name,
  icon,
  image,
  accent: accentProp,
  size,
  shape,
  variant,
  className,
}: AvatarProps): ReactNode {
  const accent = useAccentOrInheritedOrBrand(accentProp);
  const pictured = Boolean(image);
  const styles = avatarVariants({ size, shape, variant, pictured });

  if (pictured) {
    return (
      // Neutral: the picture's own skeleton and error are not the accent's.
      <Box
        accent="neutral"
        role={name === undefined ? undefined : "img"}
        aria-label={name}
        className={styles.frame({ className })}
      >
        {image}
      </Box>
    );
  }

  const content = icon ? (
    <Icon
      icon={icon}
      size={avatarIconSize[size ?? "md"]}
      className={styles.icon()}
    />
  ) : (
    // The disc is named after the whole name: "GH" spelled out says nothing.
    <Text aria-hidden className={styles.label()}>
      {name === undefined ? "" : initialsFromName(name)}
    </Text>
  );

  return (
    <Box
      accent={accent}
      role={name === undefined ? undefined : "img"}
      aria-label={name}
      className={styles.frame({ className })}
    >
      {content}
    </Box>
  );
}
