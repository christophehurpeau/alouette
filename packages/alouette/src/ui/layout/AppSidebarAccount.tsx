import type { ReactNode } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { Menu } from "../actions/Menu";
import { PressableBox } from "../actions/PressableBox";
import { Avatar } from "../data/Avatar";
import type { SVGIconElement } from "../primitives/Icon";
import { MenuCaret } from "../primitives/MenuCaret";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";

// The 32px avatar centers on the 20px icons of the selects and rows above
// (16px in, so the disc starts 10px in), and the caret ends where theirs do.
const appSidebarAccountVariants = tv({
  slots: {
    frame:
      "flex-row items-center gap-sm rounded-full pl-[10px] pr-m py-xxs min-h-control-md",
    identity: "flex-1",
    name: "text-base text-sharp",
    description: "text-sm text-muted",
    caret: "text-muted",
  },
});

export interface AppSidebarAccountProps {
  /** Account name: drives the initials and labels the trigger. */
  name: string;
  /** Second line under the name — the email, the role. */
  description?: string;
  /** Replaces the initials in the disc. */
  icon?: SVGIconElement;
  /** Accent of the disc. Defaults to the inherited accent, or `brand` outside
   * an accent scope. */
  accent?: Accent;
  /**
   * Rendered above the items — typically the `ColorModePicker`, the identity
   * being on the row already. A press there leaves the menu open.
   */
  header?: ReactNode;
  /** `MenuItem`s, and `Separator`s between groups. */
  children: ReactNode;
}

/**
 * Footer of an `AppSidebar`: the signed-in account, as a row opening a menu
 * of session actions. The row is pinned at the bottom of the viewport, so the
 * menu opens above it, as wide as the row.
 */
export function AppSidebarAccount({
  name,
  description,
  icon,
  accent,
  header,
  children,
}: AppSidebarAccountProps): ReactNode {
  const styles = appSidebarAccountVariants();

  return (
    <Menu
      label={name}
      header={header}
      side="top"
      width="anchor"
      render={(triggerProps) => (
        <PressableBox
          variant="soft"
          aria-label={name}
          className={styles.frame()}
          {...triggerProps}
        >
          <Avatar name={name} icon={icon} accent={accent} variant="enabled" />
          <View className={styles.identity()}>
            <Text numberOfLines={1} className={styles.name()}>
              {name}
            </Text>
            {description === undefined ? null : (
              <Text numberOfLines={1} className={styles.description()}>
                {description}
              </Text>
            )}
          </View>
          <MenuCaret
            open={triggerProps["aria-expanded"]}
            side="top"
            size={18}
            className={styles.caret()}
          />
        </PressableBox>
      )}
    >
      {children}
    </Menu>
  );
}
