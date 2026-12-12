import type { ReactNode } from "react";
import type { VariantProps } from "tailwind-variants";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { Box } from "../containers/Box";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";

const badgeVariants = tv({
  slots: {
    frame: "border flex-row items-center self-start rounded-full",
    // Trimmed to cap height, so the frame centers the ink rather than a line
    // box that keeps room for descenders below it; the frame's height is set
    // rather than grown from padding, since the trimmed box is shorter.
    text: "font-body-bold text-trim-cap",
    icon: "",
  },
  variants: {
    size: {
      sm: { frame: "gap-xxs px-xs h-[27px]", text: "text-xs", icon: "" },
      md: { frame: "gap-xs px-sm h-[30px]", text: "text-sm", icon: "" },
    },
    variant: {
      solid: {
        frame: "bg-emphasis border-emphasis",
        text: "text-on-emphasis",
        icon: "text-on-emphasis",
      },
      "solid.enabled": {
        frame: "bg-enabled border-enabled",
        text: "text-on-accent",
        icon: "text-on-accent",
      },
      outlined: {
        frame: "bg-highlight-accent border-accent",
        text: "text-accent",
        icon: "text-accent",
      },
    },
  },
  defaultVariants: { size: "md", variant: "solid" },
});

type BadgeVariantProps = VariantProps<typeof badgeVariants>;
type BadgeSize = NonNullable<BadgeVariantProps["size"]>;

const ICON_SIZE: Record<BadgeSize, number> = { sm: 12, md: 16 };

export interface BadgeProps {
  /** Defaults to the inherited accent, or `brand` outside an accent scope. */
  accent?: AccentOrNeutral;
  size?: BadgeSize;
  variant?: BadgeVariantProps["variant"];
  icon?: SVGIconElement;
  children?: ReactNode;
}

export function Badge({
  accent: accentProp,
  size = "md",
  variant = "solid",
  icon,
  children,
}: BadgeProps): ReactNode {
  const accent = useAccentOrInheritedOrBrand(accentProp);
  const styles = badgeVariants({ size, variant });
  return (
    <Box accent={accent} className={styles.frame()}>
      {icon ? (
        <Icon icon={icon} size={ICON_SIZE[size]} className={styles.icon()} />
      ) : null}
      <Text className={styles.text()}>{children}</Text>
    </Box>
  );
}
