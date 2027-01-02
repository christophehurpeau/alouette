import { CaretRightRegularIcon } from "alouette-icons/phosphor-icons/CaretRight";
import { Children, type ReactNode, isValidElement, useMemo } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { Box } from "../containers/Box";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { View } from "../primitives/View";
import {
  BreadcrumbItemContextProvider,
  type BreadcrumbItemContextValue,
} from "./BreadcrumbsContext";

// The trail has no ground of its own — it labels the page rather than framing
// it — and wraps rather than overflowing on a narrow screen. It is the WAI-ARIA
// breadcrumb: a navigation landmark around a list, one item per crumb, which
// react-native-web renders as `nav > ul > li`.
const breadcrumbsVariants = tv({
  slots: {
    frame: "",
    list: "flex-row flex-wrap items-center",
    // The separator follows its crumb in one row, so a wrap never leaves it
    // alone at the start of a line.
    crumb: "flex-row items-center max-w-full",
    separator: "text-muted",
  },
});

interface BreadcrumbSlotProps extends BreadcrumbItemContextValue {
  children: ReactNode;
}

function BreadcrumbSlot({
  current,
  disabled,
  onNavigate,
  children,
}: BreadcrumbSlotProps): ReactNode {
  const context = useMemo(
    () => ({ current, disabled, onNavigate }),
    [current, disabled, onNavigate],
  );
  return (
    <BreadcrumbItemContextProvider value={context}>
      {children}
    </BreadcrumbItemContextProvider>
  );
}

export interface BreadcrumbsProps {
  /** Names the landmark. Defaults to "Breadcrumb". */
  "aria-label"?: string;
  /** Icon drawn between two crumbs. Defaults to a caret. */
  separator?: SVGIconElement;
  /**
   * Called with the pressed crumb's `href`, for an app that routes in JS: the
   * crumb then cancels the anchor's own navigation. Without it, and without an
   * item `onPress`, the `<a>` navigates on web and native does nothing.
   */
  onNavigate?: (href: string) => void;
  /** Accent of the links. Defaults to the inherited one. */
  accent?: AccentOrNeutral;
  /** Disables every link of the trail. */
  disabled?: boolean;
  /** `BreadcrumbItem`s, from the root down to the page being viewed. */
  children: ReactNode;
  className?: string;
}

/**
 * Trail of the path to the current page. Each `BreadcrumbItem` is a link to an
 * ancestor except the last one, which the trail marks as the current page.
 */
export function Breadcrumbs({
  "aria-label": ariaLabel = "Breadcrumb",
  separator = <CaretRightRegularIcon />,
  onNavigate,
  accent,
  disabled = false,
  children,
  className,
}: BreadcrumbsProps): ReactNode {
  const styles = breadcrumbsVariants();
  // A conditional crumb (`{project && <BreadcrumbItem … />}`) leaves a false or
  // a null among the children, which `Children.count` would count: the last
  // real crumb would lose its current-page mark and keep a dangling separator.
  const crumbs = Children.toArray(children).filter(isValidElement);
  const lastIndex = crumbs.length - 1;

  return (
    <Box
      role="navigation"
      aria-label={ariaLabel}
      accent={accent}
      className={styles.frame({ className })}
    >
      <View role="list" className={styles.list()}>
        {crumbs.map((crumb, index) => (
          <BreadcrumbSlot
            key={crumb.key}
            current={index === lastIndex}
            disabled={disabled}
            onNavigate={onNavigate}
          >
            <View role="listitem" className={styles.crumb()}>
              {crumb}
              {index < lastIndex ? (
                <Icon
                  icon={separator}
                  size={16}
                  className={styles.separator()}
                />
              ) : null}
            </View>
          </BreadcrumbSlot>
        ))}
      </View>
    </Box>
  );
}
