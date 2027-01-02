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
    text: "font-body-bold",
    icon: "",
  },
  variants: {
    size: {
      sm: { frame: "gap-xxs px-xs py-xxs", text: "text-xs", icon: "" },
      md: { frame: "gap-xs px-sm py-xxs", text: "text-sm", icon: "" },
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
  /** Sizes the text and the icon. Defaults to `md`. */
  size?: BadgeSize;
  /**
   * `solid` (the default), `solid.enabled` for what must read as switched on,
   * `outlined` for the quietest.
   */
  variant?: BadgeVariantProps["variant"];
  /** Before the text, sized with it. */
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
