import {
  ArrowCircleDownFillIcon,
  ArrowCircleDownRegularIcon,
} from "alouette-icons/phosphor-icons/ArrowCircleDown";
import {
  ArrowCircleUpFillIcon,
  ArrowCircleUpRegularIcon,
} from "alouette-icons/phosphor-icons/ArrowCircleUp";
import { ArrowDownRegularIcon } from "alouette-icons/phosphor-icons/ArrowDown";
import { ArrowUpRegularIcon } from "alouette-icons/phosphor-icons/ArrowUp";
import { MinusRegularIcon } from "alouette-icons/phosphor-icons/Minus";
import {
  MinusCircleFillIcon,
  MinusCircleRegularIcon,
} from "alouette-icons/phosphor-icons/MinusCircle";
import type { ReactNode } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { tv } from "../../core/tv";
import { Box } from "../containers/Box";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import {
  type StatTrendDirection,
  type StatTrendSentiment,
  type StatTrendSummary,
  statTrendAriaLabel,
} from "./statTrendAriaLabel";

const statTrendVariants = tv({
  slots: {
    frame: "flex-row items-start gap-xxs",
    // One line of the label tall (--text-* × --text-*--line-height): the glyph
    // stays on the first line of a label that wraps.
    glyph: "shrink-0 justify-center",
    // The frame takes its baseline from the label, not from the glyph before
    // it: a `Stat` aligns it with the figure.
    label: "shrink self-baseline",
    icon: "",
  },
  variants: {
    size: {
      sm: { glyph: "h-[1.225rem]", label: "text-sm" },
      md: { glyph: "h-[1.4rem]", label: "text-base" },
      lg: { glyph: "h-[1.575rem]", label: "text-lg" },
      xl: { glyph: "h-[2.1rem]", label: "text-xl" },
    },
    judged: {
      true: { label: "text-accent", icon: "text-accent" },
      false: { label: "text-muted", icon: "text-muted" },
    },
  },
});

export type StatTrendSize = "lg" | "md" | "sm" | "xl";

const iconSizes: Record<StatTrendSize, number> = {
  sm: 16,
  md: 18,
  lg: 20,
  xl: 24,
};

const sentimentAccents: Record<StatTrendSentiment, AccentOrNeutral> = {
  positive: "success",
  negative: "danger",
  neutral: "neutral",
};

// The sentiment changes the glyph too, so it never rests on the color alone: a
// bare arrow when neutral, in a ring when positive, in a disc when negative.
const trendIcons: Record<
  StatTrendDirection,
  Record<StatTrendSentiment, SVGIconElement>
> = {
  up: {
    neutral: <ArrowUpRegularIcon />,
    positive: <ArrowCircleUpRegularIcon />,
    negative: <ArrowCircleUpFillIcon />,
  },
  down: {
    neutral: <ArrowDownRegularIcon />,
    positive: <ArrowCircleDownRegularIcon />,
    negative: <ArrowCircleDownFillIcon />,
  },
  flat: {
    neutral: <MinusRegularIcon />,
    positive: <MinusCircleRegularIcon />,
    negative: <MinusCircleFillIcon />,
  },
};

export interface StatTrendProps {
  /** Which way the figure moved. */
  direction: StatTrendDirection;
  /**
   * Whether that move is good news, whatever its direction: a churn going down
   * is `positive`. Defaults to `neutral`, which gives no verdict.
   */
  sentiment?: StatTrendSentiment;
  /** The size of the move and what it is compared to: `"12% vs last month"`. */
  label: string;
  /** Defaults to `"sm"`. Raise it with the `valueClassName` of the `Stat`. */
  size?: StatTrendSize;
  /**
   * Words the trend for assistive tech, which sees neither the arrow nor the
   * color. Defaults to `"up 12% vs last month, positive"`.
   */
  formatAriaLabel?: (trend: StatTrendSummary) => string;
}

/** How the figure of a `Stat` moved: passed to its `trend`. */
export function StatTrend({
  direction,
  sentiment = "neutral",
  label,
  size = "sm",
  formatAriaLabel = statTrendAriaLabel,
}: StatTrendProps): ReactNode {
  const styles = statTrendVariants({ size, judged: sentiment !== "neutral" });
  return (
    <Box
      accent={sentimentAccents[sentiment]}
      role="img"
      aria-label={formatAriaLabel({ direction, sentiment, label })}
      className={styles.frame()}
    >
      <View className={styles.glyph()}>
        <Icon
          icon={trendIcons[direction][sentiment]}
          size={iconSizes[size]}
          className={styles.icon()}
        />
      </View>
      {/* A no-break space holds the line, and its baseline, of a label not known
          yet. */}
      <Text className={styles.label()}>{label || "\u00A0"}</Text>
    </Box>
  );
}
