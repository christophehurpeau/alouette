import {
  Children,
  Fragment,
  type ReactElement,
  type ReactNode,
  isValidElement,
} from "react";
import { tv } from "../../core/tv";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";

// The width that counts is the header's own, not the window's: a page beside a
// sidebar is narrower than its screen. So web measures the frame with a
// container query, and native, whose pages take the whole screen, falls back to
// the window's breakpoints.
const pageHeaderVariants = tv({
  slots: {
    frame: "w-full web:@container",
    // A crumb pads its label: pulled back, the trail starts on the title's edge.
    breadcrumbs: "-ml-xxs",
    row: "flex-row flex-wrap items-start gap-x-l gap-y-m",
    // Sized by the title on one line, so the actions stay beside it as long as
    // both fit and drop under it otherwise, never squeezing it. From 960px the
    // title has room to wrap beside them, and 360px is the least it is left.
    // It outgrows the actions' own `grow`, which is for a line of their own.
    lead: "flex-row items-start gap-xxs shrink grow-[9999] web:@min-[960px]:basis-[360px] native:lg:basis-[360px]",
    // As tall as the controls beside it, whose middle is that of its first line.
    text: "shrink grow min-h-control-md justify-center",
    title:
      "font-heading-bold text-xl leading-tight py-control-inset web:text-balance web:@min-[480px]:text-2xl web:@min-[480px]:py-0 native:sm:text-2xl native:sm:py-0",
    // No width of its own on web, or a sentence would push the actions under a
    // title they fit beside. Yoga would measure its height at that zero width.
    description:
      "text-muted web:w-0 web:min-w-full web:@min-[480px]:pt-xxs native:sm:pt-xxs",
    actions:
      "flex-row flex-wrap items-start gap-sm shrink max-w-full grow web:@min-[480px]:grow-0 native:sm:grow-0",
    action: "shrink max-w-full",
  },
  variants: {
    // The primary action fills what is left of a phone's width: beside the
    // others, or alone on the line it wrapped onto.
    primary: {
      true: { action: "grow" },
    },
  },
});

function toActionElements(actions: ReactNode): ReactElement[] {
  const content =
    isValidElement<{ children?: ReactNode }>(actions) &&
    actions.type === Fragment
      ? actions.props.children
      : actions;
  // A conditional action leaves a false or a null, which must not be the last.
  return Children.toArray(content).filter((child) => isValidElement(child));
}

export interface PageHeaderProps {
  /** Names the screen: its only level 1 heading (an `<h1>` on web). */
  title: string;
  /**
   * What can be done on the page: a `Button`, or several as the direct children
   * of a fragment, the primary one last. A long list belongs in a `Menu`.
   */
  actions?: ReactNode;
  /** A `Breadcrumbs`, above the title. */
  breadcrumbs?: ReactNode;
  /** A `PageHeaderBack`, before the title. */
  back?: ReactNode;
  /** One muted line under the title, only for what the title does not say. */
  description?: string;
  className?: string;
}

/**
 * The top of a screen's content: its title, where it sits and what can be done
 * on it. The actions sit beside the title while both fit, and under it
 * otherwise. `SectionTitle` heads the sections below it.
 */
export function PageHeader({
  title,
  actions,
  breadcrumbs,
  back,
  description,
  className,
}: PageHeaderProps): ReactNode {
  const styles = pageHeaderVariants();
  const actionElements = toActionElements(actions);

  return (
    <View className={styles.frame({ className })}>
      {breadcrumbs ? (
        <View className={styles.breadcrumbs()}>{breadcrumbs}</View>
      ) : null}
      <View className={styles.row()}>
        <View className={styles.lead()}>
          {back}
          <View className={styles.text()}>
            <Text role="heading" aria-level={1} className={styles.title()}>
              {title}
            </Text>
            {description ? (
              <Paragraph className={styles.description()}>
                {description}
              </Paragraph>
            ) : null}
          </View>
        </View>
        {actionElements.length === 0 ? null : (
          <View className={styles.actions()}>
            {actionElements.map((action, index) => (
              <View
                key={action.key}
                className={styles.action({
                  primary: index === actionElements.length - 1,
                })}
              >
                {action}
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}
