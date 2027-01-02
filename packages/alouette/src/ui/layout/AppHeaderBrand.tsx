import { type ReactNode, createContext, use } from "react";
import type { GestureResponderEvent } from "react-native";
import { tv } from "../../core/tv";
import { PressableBox } from "../actions/PressableBox";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";

const appHeaderBrandVariants = tv({
  slots: {
    // The header slot aligns the brand.
    frame: "flex-row items-center gap-sm",
    // The text column shrinks, so a title longer than the room it is given (a
    // sidebar's column) is cut to one line rather than overflowing it.
    text: "shrink",
    title: "font-heading-bold",
    subtitle: "text-muted text-sm",
  },
  variants: {
    // A sidebar's column, narrower than a bar and holding actions beside the
    // brand, takes a smaller title, so a product name fits beside them.
    placement: {
      header: { title: "text-xl" },
      sidebar: { title: "text-lg" },
    },
    interactive: {
      // A pressable needs room for its hover fill and focus outline. `-ml-xs`
      // pulls that leading padding back out, so the fill bleeds into the
      // header's gutter and the mark stays flush with the content edge — a linked brand lands exactly
      // where a display-only one does. The trailing padding is kept: it only
      // extends the hit area towards the navigation, where nothing lines up.
      // The title alone is shorter than a touch target, so the control height
      // is the floor, as on every other pressable of the bar.
      true: {
        frame:
          "rounded-sm min-h-control-md py-xxs px-xs md:px-sm -ml-xs md:-ml-sm",
      },
      false: {},
    },
  },
  defaultVariants: { interactive: false, placement: "header" },
});

type AppHeaderBrandPlacement = "header" | "sidebar";

/** Internal: set by `AppSidebar` around its `brand`. */
export const AppHeaderBrandPlacementContext =
  createContext<AppHeaderBrandPlacement>("header");

export interface AppHeaderBrandProps {
  /** Name of the product, cut to one line. */
  title: ReactNode;
  /** Muted line under the title, cut to one line. */
  subtitle?: ReactNode;
  /** Rendered before the title, typically a `BrandLogo`. */
  brandLogo?: ReactNode;
  /**
   * Home destination. Renders a real `<a href>` on web (native ignores it);
   * expo Router's `<Link asChild>` injects it together with `onPress`.
   */
  href?: string;
  /**
   * Makes the brand a pressable, as `href` does. With an `href` on web, call
   * `event.preventDefault()` to navigate from it.
   */
  onPress?: (event: GestureResponderEvent) => void;
  /** Names the pressable in place of its texts: "Back to the home page". */
  "aria-label"?: string;
}

/**
 * Product identity in the start slot of an `AppHeader`. Given `href` or
 * `onPress` it becomes a pressable with the full interactive state set, instead
 * of a display-only row wrapped in a link.
 */
export function AppHeaderBrand({
  title,
  subtitle,
  brandLogo,
  href,
  onPress,
  ...props
}: AppHeaderBrandProps): ReactNode {
  const interactive = href !== undefined || onPress !== undefined;
  const placement = use(AppHeaderBrandPlacementContext);
  const styles = appHeaderBrandVariants({ interactive, placement });
  const content = (
    <>
      {brandLogo}
      <View className={styles.text()}>
        <Text numberOfLines={1} className={styles.title()}>
          {title}
        </Text>
        {subtitle ? (
          <Text numberOfLines={1} className={styles.subtitle()}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </>
  );

  if (!interactive) {
    return (
      <View className={styles.frame()} {...props}>
        {content}
      </View>
    );
  }

  return (
    <PressableBox
      variant="soft"
      className={styles.frame()}
      // Spread, not written as props: react-native's Pressable types have no
      // href, while react-native-web forwards it as a real anchor.
      {...{
        role: href === undefined ? "button" : "link",
        href,
        onPress,
        ...props,
      }}
    >
      {content}
    </PressableBox>
  );
}
