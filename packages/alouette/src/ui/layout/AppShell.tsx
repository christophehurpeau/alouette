import type { ReactNode } from "react";
import {
  SafeAreaScope,
  allSafeAreaEdges,
  useConsumedSafeAreaEdges,
} from "../../core/SafeAreaEdgesContext";
import { tv } from "../../core/tv";
import { useScreenSafeAreaPadding } from "../../core/useScreenSafeAreaPadding";
import { ScrollView, type ScrollViewProps } from "../primitives/ScrollView";
import { View } from "../primitives/View";

// The shell scrolls as one page: the header and the footer are part of the
// scrolled content, not chrome pinned around it, so the screen keeps the whole
// viewport and the bar comes back by scrolling up.
// `position: sticky` has no React Native equivalent, so the rail's is `web:`-only
// and it scrolls with the page on device — where a bottom NavBar, not a side
// rail, is the navigation anyway.
export const appShellVariants = tv({
  slots: {
    frame: "min-h-full",
    // The page's ground rides with the content, which is opaque and always
    // fills the shell — the frame's own ground shows in one place only: the
    // band a bounce opens past an edge.
    content: "bg-screen",
    body: "flex-col md:flex-row",
    sidebar:
      "shrink-0 self-stretch p-sm md:p-m web:sticky web:top-0 web:max-h-screen",
    // `shrink` is not redundant with `grow`: React Native's shrink is 0, so the
    // screen would otherwise take its content's widest line as its width and
    // widen the row past the shell — and the scroll is vertical, so what leaves
    // the right edge is clipped, not reachable.
    main: "grow shrink",
  },
  variants: {
    // `flex-1` rather than `grow`: a zero basis, so the content is exactly the
    // scroll's height instead of at least it, and the body exactly what the
    // header and the footer leave — a definite height a screen can fill.
    fill: {
      true: { content: "flex-1 overflow-hidden", body: "flex-1" },
      false: { content: "grow", body: "grow" },
    },
    withHeader: {
      // That band bares the scroll container, never the content that slid away,
      // so the frame carries the ground each end needs: the `bar` header's
      // above, the screen's below, split at the middle where no band reaches.
      // React Native cannot paint a gradient on a ScrollView, so native keeps
      // the flat bar ground.
      true: {
        frame:
          "bg-highlight web:bg-linear-to-b web:from-highlight web:from-50% web:to-screen web:to-50%",
      },
      false: { frame: "bg-screen" },
    },
  },
});

export interface AppShellProps extends Omit<ScrollViewProps, "children"> {
  /**
   * Top chrome — typically an `AppHeader`. It owns its safe-area top inset, and
   * the shell takes the `bar` header's ground for its own, so a pull past the
   * top of the scroll goes on showing the bar rather than baring the screen.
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
  header,
  footer,
  fill = false,
  children,
  className,
  contentContainerClassName,
  contentContainerStyle,
  ...props
}: AppShellProps): ReactNode {
  const styles = appShellVariants({ fill, withHeader: header !== undefined });
  const consumedEdges = useConsumedSafeAreaEdges();
  // The header pads its own top inset so its background bleeds under the status
  // bar; every other edge is padded around the whole scrolled page, which puts
  // the bottom one below the footer instead of above it.
  const paddedEdges = allSafeAreaEdges.filter(
    (edge) =>
      !consumedEdges.includes(edge) &&
      !(header !== undefined && edge === "top"),
  );
  const safeAreaPadding = useScreenSafeAreaPadding(paddedEdges);

  return (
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
      {header}
      <SafeAreaScope consumedEdges={allSafeAreaEdges}>
        <View className={styles.body()}>{children}</View>
        {footer}
      </SafeAreaScope>
    </ScrollView>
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
    <View role="main" className={appShellVariants().main({ className })}>
      {children}
    </View>
  );
}
