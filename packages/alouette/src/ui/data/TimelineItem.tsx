import type { ReactNode } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { AccentScope } from "../containers/AccentScope";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { useTimelineItemContext } from "./TimelineContext";
import { TimelineTime } from "./TimelineTime";

// The rail is laid out, never measured: the line is the segments left around
// the marker, so it touches a marker of any size, and the last one grows with
// the content. `railHead` is one text-base line (1.4rem) between the 0.3rem that
// `content` pads above the title, so the marker it centers sits on the title's
// first line whatever the root font size and however the title wraps.
const timelineItemVariants = tv({
  slots: {
    frame: "flex-row gap-xs",
    rail: "w-[32px] shrink-0 items-center",
    railHead: "h-[2rem] items-center justify-center",
    lineAbove: "w-[2px] flex-1",
    lineBelow: "w-[2px] flex-1",
    lineToNext: "w-[2px] grow",
    marker: "shrink-0",
    dot: "size-[12px] rounded-full bg-accent",
    // The hairline is the line's own color: a neutral disc has the ground of the
    // screen, and the line would stop short of a glyph floating on it.
    iconDisc:
      "size-[28px] flex-center rounded-full border border-border-muted bg-highlight-accent",
    content: "flex-1 min-w-0 pt-[0.3rem]",
    title: "font-body-bold text-base",
    time: "text-sm text-muted",
    body: "pt-xs",
  },
  variants: {
    first: {
      false: { lineAbove: "bg-border-muted" },
    },
    last: {
      false: {
        lineBelow: "bg-border-muted",
        lineToNext: "bg-border-muted",
        content: "pb-m",
      },
    },
  },
});

export interface TimelineItemProps {
  /** What happened: inline content, on the line the marker is centered on. */
  title: ReactNode;
  /** When it happened, already formatted by the app in its own locale. */
  time?: string;
  /**
   * Machine-readable form of `time` (`2026-08-12T18:30Z`), rendered as a
   * `<time>` element on web and ignored on native.
   */
  dateTime?: string;
  /** Glyph of the marker, in place of the dot. */
  icon?: SVGIconElement;
  /**
   * Replaces the whole marker, `icon` included: an `Avatar` for who did it. Up
   * to 32px, the width of the rail.
   */
  marker?: ReactNode;
  /** Accent of the marker, never of the content. Defaults to the `Timeline`'s. */
  accent?: AccentOrNeutral;
  /** Details under the title: a `Paragraph`, a card, a `CodeBlock`. */
  children?: ReactNode;
}

/**
 * One event of a `Timeline`. The marker is decorative: a state it colors has to
 * be said by the `title` too.
 */
export function TimelineItem({
  title,
  time,
  dateTime,
  icon,
  marker,
  accent,
  children,
}: TimelineItemProps): ReactNode {
  const { first, last, accent: timelineAccent } = useTimelineItemContext();
  const styles = timelineItemVariants({ first, last });

  function renderMarker(): ReactNode {
    if (marker) return marker;
    if (icon) {
      return (
        <View className={styles.iconDisc()}>
          <Icon icon={icon} size={16} className="text-accent" />
        </View>
      );
    }
    return <View className={styles.dot()} />;
  }

  return (
    <View role="listitem" className={styles.frame()}>
      <View className={styles.rail()}>
        <View className={styles.railHead()}>
          <View className={styles.lineAbove()} />
          <AccentScope accent={accent ?? timelineAccent}>
            <View className={styles.marker()}>{renderMarker()}</View>
          </AccentScope>
          <View className={styles.lineBelow()} />
        </View>
        <View className={styles.lineToNext()} />
      </View>
      <View className={styles.content()}>
        <Text className={styles.title()}>{title}</Text>
        {time === undefined ? null : (
          <TimelineTime
            time={time}
            dateTime={dateTime}
            className={styles.time()}
          />
        )}
        {children ? <View className={styles.body()}>{children}</View> : null}
      </View>
    </View>
  );
}
