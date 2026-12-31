import type { ReactNode } from "react";
import {
  SafeAreaScope,
  allSafeAreaEdges,
  useConsumedSafeAreaEdges,
} from "../../core/SafeAreaEdgesContext";
import { useScreenSafeAreaPadding } from "../../core/useScreenSafeAreaPadding";
import { ScrollView, type ScrollViewProps } from "../primitives/ScrollView";
import { View } from "../primitives/View";
import { appShellVariants } from "./appShellVariants";
import { mainRegionId } from "./mainRegionId";
import {
  edgesBelowHeader,
  hasChrome,
  headerConsumedEdges,
  useHeaderOwnsTopInset,
} from "./screenChrome";

export interface AppShellProps extends Omit<ScrollViewProps, "children"> {
  /**
   * The `SkipLink` to the screen, rendered before everything else so it is the
   * first Tab stop of the page. Several, to the navigation or a search, go in
   * a fragment.
   */
  skipLink?: ReactNode;
  /**
   * Top chrome — typically an `AppHeader`. It owns its safe-area top inset
   * (unless a `SafeAreaScope` declares a native header over the screen, which
   * the shell then clears), and the shell takes the `bar` header's ground for
   * its own, so a pull past the top of the scroll goes on showing the bar
   * rather than baring the screen.
   */
  header?: ReactNode;
  /** Bottom chrome — a `contentinfo` bar closing the scrolled page. */
  footer?: ReactNode;
  /**
   * The screen gets exactly the room the chrome leaves and the shell does not
   * scroll: for a screen that scrolls its own parts (an editor, a terminal, a
   * map), which fills it with `flex-1`. Only classes change, so a root layout
   * can set it per route without remounting the screen.
   */
  fill?: boolean;
  /**
   * The body row: an optional `AppShellSidebar` followed by an `AppShellMain`.
   * The shell renders no landmark of its own, so whatever route composes the
   * body brings its own `AppShellMain`.
   */
  children?: ReactNode;
}

/**
 * Application shell without the body: the scroll container, the header, the
 * footer and the row the body sits in. A route composes that row itself, with
 * `AppShellSidebar` and `AppShellMain` — which is how a shell rendered once, in
 * an app's root layout, gets a rail that belongs to one section only. When the
 * whole shell is decided in one place, use `AppLayout` instead: it takes the
 * `sidebar` and the screen as props and composes these three for you.
 */
export function AppShell({
  skipLink,
  header,
  footer,
  fill = false,
  children,
  className,
  contentContainerClassName,
  contentContainerStyle,
  ...props
}: AppShellProps): ReactNode {
  const withHeader = hasChrome(header);
  const styles = appShellVariants({ fill, withHeader });
  const headerOwnsTopInset = useHeaderOwnsTopInset(withHeader);
  const consumedEdges = useConsumedSafeAreaEdges();
  // Every edge but the header's is padded around the whole scrolled page, which
  // puts the bottom one below the footer instead of above it.
  const safeAreaPadding = useScreenSafeAreaPadding(
    edgesBelowHeader(
      allSafeAreaEdges.filter((edge) => !consumedEdges.includes(edge)),
      headerOwnsTopInset,
    ),
  );

  return (
    <>
      {skipLink}
      <ScrollView
        className={styles.frame({ className })}
        contentContainerClassName={styles.content({
          className: contentContainerClassName,
        })}
        contentContainerStyle={
          safeAreaPadding
            ? [contentContainerStyle, safeAreaPadding]
            : contentContainerStyle
        }
        scrollEnabled={!fill}
        {...props}
      >
        <SafeAreaScope consumedEdges={headerConsumedEdges(headerOwnsTopInset)}>
          {header}
        </SafeAreaScope>
        <SafeAreaScope consumedEdges={allSafeAreaEdges}>
          <View className={styles.body()}>{children}</View>
          {footer}
        </SafeAreaScope>
      </ScrollView>
    </>
  );
}

export interface AppShellSidebarProps {
  /**
   * The rail itself, composed by the caller — typically a
   * `<NavBar orientation="vertical" className="w-[220px] grow">`: the width
   * fixes the rail and `grow` fills the height the slot is stretched to. The
   * slot carries no landmark of its own, the composed navigation is the
   * landmark.
   */
  children?: ReactNode;
  className?: string;
}

/**
 * Left rail beside the screen, inside an `AppShell` body and **before** the
 * `AppShellMain` it sits next to. From `md` the two share a row; below it the
 * rail stacks above the screen.
 */
export function AppShellSidebar({
  children,
  className,
}: AppShellSidebarProps): ReactNode {
  return (
    <View className={appShellVariants().sidebar({ className })}>
      {children}
    </View>
  );
}

export interface AppShellMainProps {
  /** The screen itself. */
  children?: ReactNode;
  className?: string;
}

/**
 * The `main` landmark inside an `AppShell` body, sized to whatever the rail and
 * the chrome leave. One per rendered shell — a route composing the body owns it.
 */
export function AppShellMain({
  children,
  className,
}: AppShellMainProps): ReactNode {
  return (
    <View
      id={mainRegionId}
      role="main"
      className={appShellVariants().main({ className })}
    >
      {children}
    </View>
  );
}
