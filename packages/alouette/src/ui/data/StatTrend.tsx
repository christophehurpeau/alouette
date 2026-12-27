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
    // One text-sm line tall (--text-sm × --text-sm--line-height): the glyph
    // stays on the first line of a label that wraps.
    glyph: "h-[1.225rem] shrink-0 justify-center",
    label: "shrink text-sm",
    icon: "",
  },
  variants: {
    judged: {
      true: { label: "text-accent", icon: "text-accent" },
      false: { label: "text-muted", icon: "text-muted" },
    },
  },
});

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
  formatAriaLabel = statTrendAriaLabel,
}: StatTrendProps): ReactNode {
  const styles = statTrendVariants({ judged: sentiment !== "neutral" });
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
          size={16}
          className={styles.icon()}
        />
      </View>
      <Text className={styles.label()}>{label}</Text>
    </Box>
  );
}
