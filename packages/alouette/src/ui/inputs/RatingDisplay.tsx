import {
  StarFillIcon,
  StarRegularIcon,
} from "alouette-icons/phosphor-icons/Star";
import { StarHalfFillIcon } from "alouette-icons/phosphor-icons/StarHalf";
import type { ReactNode } from "react";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { AccentScope, type AccentScopeProps } from "../containers/AccentScope";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";
import { getRatingLabel, getStarFill, listStars } from "./ratingValue";

export type RatingDisplaySize = "md" | "sm";

const starSizeBySize: Record<RatingDisplaySize, number> = { sm: 16, md: 24 };

export interface RatingDisplayProps {
  /** A score, fractions included: the stars round it to the nearest half. */
  value: number;
  /** Number of stars. Defaults to 5. */
  max?: number;
  /** `sm` sits on a line of text, in a list row. Defaults to `md`. */
  size?: RatingDisplaySize;
  accent?: AccentScopeProps["accent"];
  /** Replaces the default accessible name, "4.5 out of 5". */
  "aria-label"?: string;
}

/** Shows a score, an average for instance. `Rating` is the one that asks for it. */
export function RatingDisplay({
  value,
  max = 5,
  size = "md",
  accent,
  "aria-label": ariaLabel = getRatingLabel(value, max),
}: RatingDisplayProps): ReactNode {
  const starSize = starSizeBySize[size];
  return (
    <AccentScope accent={useAccentOrInheritedOrBrand(accent)}>
      <View
        accessible
        role="img"
        aria-label={ariaLabel}
        className="flex-row self-start"
      >
        {listStars(max).map((star) => {
          const fill = getStarFill(value, star);
          return (
            <View key={star}>
              <Icon
                icon={fill === "full" ? <StarFillIcon /> : <StarRegularIcon />}
                size={starSize}
                className="text-accent"
              />
              {fill === "half" ? (
                <View className="absolute inset-0">
                  <Icon
                    icon={<StarHalfFillIcon />}
                    size={starSize}
                    className="text-accent"
                  />
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </AccentScope>
  );
}
