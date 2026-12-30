import { type ReactNode, use } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { Box } from "../containers/Box";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { AvatarGroupContext } from "./AvatarGroupContext";
import { type AvatarVariantProps, avatarVariants } from "./avatarVariants";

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
  accent?: Accent;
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
  size: sizeProp,
  shape: shapeProp,
  variant,
  className,
}: AvatarProps): ReactNode {
  // The group wins: its overlap and its rings are drawn for one size and shape.
  const group = use(AvatarGroupContext);
  const size = group?.size ?? sizeProp;
  const shape = group?.shape ?? shapeProp;
  const accent = useAccentOrInheritedOrBrand(accentProp);
  const pictured = Boolean(image);
  const styles = avatarVariants({
    size,
    shape,
    variant,
    pictured,
    grouped: group !== null,
    covered: group?.covered,
  });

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
