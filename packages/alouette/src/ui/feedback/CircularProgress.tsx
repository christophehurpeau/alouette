import { type ReactNode, useEffect, useState } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { AccentScope, type AccentScopeProps } from "../containers/AccentScope";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";
import { RingCircle } from "./RingCircle";

export type CircularProgressSize = "lg" | "md" | "sm" | "xs";

const diameterBySize: Record<CircularProgressSize, number> = {
  xs: 16,
  sm: 32,
  md: 64,
  lg: 128,
};

const strokeWidthBySize: Record<CircularProgressSize, number> = {
  xs: 2,
  sm: 4,
  md: 8,
  lg: 16,
};

/**
 * Share of the circumference the indeterminate arc covers: short enough that
 * it never reads as an operation about to complete, which is all a turning
 * ring can honestly say when the remaining time is unknown.
 */
const indeterminateArcRatio = 0.25;

/**
 * Time from `loading` going false until the indeterminate ring has faded out —
 * how long a consumer must keep it mounted to see the fade instead of cutting
 * it off.
 */
export const indeterminateCircularProgressExitDurationMs =
  animationDurationsMs.fade;

const ringVariants = tv({
  slots: {
    frame: "relative transition-opacity duration-fade",
    track: "absolute inset-0",
    fill: "absolute inset-0",
  },
  variants: {
    hidden: {
      true: { frame: "opacity-0" },
      false: { frame: "opacity-100" },
    },
    // On the fill's wrapper, never on `Icon`, which drops its className on
    // native but for the `text-*` tint.
    spinning: {
      true: { fill: "animate-spin" },
    },
  },
  defaultVariants: { hidden: false, spinning: false },
});

interface RingProps {
  /** Share of the circumference the fill covers, 0-1. */
  fillRatio: number;
  hidden: boolean;
  spinning: boolean;
  accent?: AccentScopeProps["accent"];
  size: CircularProgressSize;
}

function Ring({
  fillRatio,
  hidden,
  spinning,
  accent: accentProp,
  size,
}: RingProps): ReactNode {
  const accent = useAccentOrInheritedOrBrand(accentProp);
  const diameter = diameterBySize[size];
  const strokeWidth = strokeWidthBySize[size];
  const radius = (diameter - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = diameter / 2;
  const styles = ringVariants({ hidden, spinning });

  return (
    <AccentScope accent={accent}>
      <View
        className={styles.frame()}
        style={{ width: diameter, height: diameter }}
      >
        <View className={styles.track()}>
          <Icon
            icon={
              <RingCircle
                center={center}
                radius={radius}
                strokeWidth={strokeWidth}
              />
            }
            size={diameter}
            className="text-border-muted"
          />
        </View>
        <View className={styles.fill()}>
          <Icon
            icon={
              <RingCircle
                center={center}
                radius={radius}
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - fillRatio)}
              />
            }
            size={diameter}
            className="text-accent"
          />
        </View>
      </View>
    </AccentScope>
  );
}

export interface CircularProgressProps {
  /** Known completion percentage, 0-100. For an unknown percentage (e.g.
   * reconnecting, page transitions), use `IndeterminateCircularProgress` instead. */
  progress: number;
  hidden?: boolean;
  accent?: AccentScopeProps["accent"];
  size?: CircularProgressSize;
}

export function CircularProgress({
  progress,
  hidden = false,
  accent,
  size = "md",
}: CircularProgressProps): ReactNode {
  const clampedProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <Ring
      fillRatio={clampedProgress / 100}
      hidden={hidden}
      spinning={false}
      accent={accent}
      size={size}
    />
  );
}

export interface IndeterminateCircularProgressProps {
  /** Whether an operation is in progress. A short arc turns around the track
   * while `true`, then fades out once `false` — it never pretends to fill,
   * since the remaining time is unknown. */
  loading: boolean;
  accent?: AccentScopeProps["accent"];
  size?: CircularProgressSize;
}

export function IndeterminateCircularProgress({
  loading,
  accent,
  size = "md",
}: IndeterminateCircularProgressProps): ReactNode {
  // Keep turning through the fade-out — stopping on `loading` would snap the
  // arc back to 12 o'clock while it is still visible — then stop, so a ring
  // left mounted at rest runs no infinite animation.
  const [spinning, setSpinning] = useState(loading);
  useEffect(() => {
    if (loading) {
      setSpinning(true);
      return undefined;
    }
    const timer = setTimeout(() => {
      setSpinning(false);
    }, indeterminateCircularProgressExitDurationMs);
    return () => {
      clearTimeout(timer);
    };
  }, [loading]);

  return (
    <Ring
      fillRatio={indeterminateArcRatio}
      hidden={!loading}
      spinning={spinning}
      accent={accent}
      size={size}
    />
  );
}
