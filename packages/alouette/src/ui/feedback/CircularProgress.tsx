import { type ReactNode, useEffect, useState } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { AccentScope, type AccentScopeProps } from "../containers/AccentScope";
import { Icon } from "../primitives/Icon";
import { View } from "../primitives/View";
import { RingCircle } from "./RingCircle";
import { type ProgressLabelProps, clampProgress } from "./progressbar";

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
 * Where the indeterminate fill stops creeping: far enough from a full ring
 * that it never reads as an operation about to complete, since how much is
 * left is unknown. From there the segment crawls around the track instead.
 */
const creepPlateauRatio = 2 / 3;
/** The first jump, so the press is answered at once. */
const creepStartRatio = 0.2 * creepPlateauRatio;
const creepStartDelayMs = 100;
/** Longest pause between two creep steps; each step's fill animates over
 * `duration-progress`, longer than this, so the steps blend into one motion. */
const maxCreepStepMs = 500;
/** Share of the way to the plateau still left once `expectedDurationMs` has
 * elapsed, when the fill starts crawling. */
const creepRemainingAtExpectedDuration = 0.05;

/**
 * Time from `loading` going false until the indeterminate ring has closed into
 * a full ring and faded out — how long a consumer must keep it mounted to see
 * the finish instead of cutting it off.
 */
export const indeterminateCircularProgressExitDurationMs =
  animationDurationsMs.progress + animationDurationsMs.fade;

const ringVariants = tv({
  slots: {
    frame: "relative transition-opacity duration-fade",
    track: "absolute inset-0",
    fill: "absolute inset-0 will-change-animation",
  },
  variants: {
    hidden: {
      true: { frame: "opacity-0" },
      false: { frame: "opacity-100" },
    },
    // On the fill's wrapper, never on `Icon`, which drops its className on
    // native but for the `text-*` tint.
    crawling: {
      true: { fill: "animate-crawl" },
    },
  },
  defaultVariants: { hidden: false, crawling: false },
});

interface RingProps extends ProgressLabelProps {
  /** `undefined` while indeterminate, announced as busy instead. */
  value: number | undefined;
  /** Share of the circumference the fill covers, 0-1. */
  fillRatio: number;
  hidden: boolean;
  "aria-hidden"?: boolean;
  crawling: boolean;
  accent?: AccentScopeProps["accent"];
  size: CircularProgressSize;
}

function Ring({
  value,
  fillRatio,
  hidden,
  "aria-hidden": ariaHidden = false,
  crawling,
  accent: accentProp,
  size,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: RingProps): ReactNode {
  const accent = useAccentOrInheritedOrBrand(accentProp);
  const diameter = diameterBySize[size];
  const strokeWidth = strokeWidthBySize[size];
  const radius = (diameter - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = diameter / 2;
  const styles = ringVariants({ hidden, crawling });

  return (
    <AccentScope accent={accent}>
      <View
        role="progressbar"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-hidden={hidden || ariaHidden}
        aria-valuemin={value === undefined ? undefined : 0}
        aria-valuemax={value === undefined ? undefined : 100}
        aria-valuenow={value === undefined ? undefined : Math.round(value)}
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

export interface CircularProgressProps extends ProgressLabelProps {
  /** Known completion percentage, 0-100. For an unknown percentage (e.g.
   * reconnecting, page transitions), use `IndeterminateCircularProgress` instead. */
  progress: number;
  /**
   * Fades the ring out, and hides it from assistive tech. It keeps its room.
   */
  hidden?: boolean;
  /** Defaults to the inherited accent, or `brand` outside an accent scope. */
  accent?: AccentScopeProps["accent"];
  /** Diameter: `xs` 16px, `sm` 32px, `md` 64px (the default), `lg` 128px. */
  size?: CircularProgressSize;
}

export function CircularProgress({
  progress,
  hidden = false,
  accent,
  size = "md",
  ...labelProps
}: CircularProgressProps): ReactNode {
  const clampedProgress = clampProgress(progress);

  return (
    <Ring
      {...labelProps}
      value={clampedProgress}
      fillRatio={clampedProgress / 100}
      hidden={hidden}
      crawling={false}
      accent={accent}
      size={size}
    />
  );
}

export interface IndeterminateCircularProgressProps extends ProgressLabelProps {
  /** Whether an operation is in progress. While `true` the fill creeps toward
   * two thirds of the ring, then the whole segment crawls around the track:
   * the work goes on, but how much is left is unknown, so the ring never
   * closes on its own. Once `false` the operation is over: the fill closes
   * into a full ring, then fades out. */
  loading: boolean;
  /**
   * The order of magnitude, in ms, the operation is expected to take (`100`,
   * `1_000`, `10_000`, `60_000`…). The fill reaches its plateau around that
   * time, so a quick operation answers at once and a long one does not stall
   * early. Required: only the caller knows what it is waiting for. Assume a
   * fast network unless a live measurement adapts it; in doubt, the lowest.
   */
  expectedDurationMs: number;
  /** Defaults to the inherited accent, or `brand` outside an accent scope. */
  accent?: AccentScopeProps["accent"];
  /** Diameter: `xs` 16px, `sm` 32px, `md` 64px (the default), `lg` 128px. */
  size?: CircularProgressSize;
  /**
   * Hides the ring from assistive tech: for a spinner inside a control that
   * already announces it is busy (`aria-busy`), where a nested progress bar
   * would be announced twice.
   */
  "aria-hidden"?: boolean;
}

interface CreepingFill {
  fillRatio: number;
  crawling: boolean;
  hidden: boolean;
}

function useCreepingFill(
  loading: boolean,
  expectedDurationMs: number,
): CreepingFill {
  const [fillRatio, setFillRatio] = useState(0);
  const [crawling, setCrawling] = useState(false);
  const [hidden, setHidden] = useState(!loading);

  useEffect(() => {
    if (!loading) return undefined;

    setHidden(false);
    setCrawling(false);
    setFillRatio(0);
    const stepMs = Math.min(maxCreepStepMs, Math.max(expectedDurationMs, 1));
    const stepCount = Math.max(1, Math.round(expectedDurationMs / stepMs));
    // Each step covers the same share of what is left, so the fill slows
    // down as it nears the plateau and is there after `stepCount` steps.
    const stepShare = 1 - creepRemainingAtExpectedDuration ** (1 / stepCount);
    let steps = 0;

    const startTimer = setTimeout(
      () => {
        setFillRatio(creepStartRatio);
      },
      Math.min(creepStartDelayMs, stepMs),
    );
    const stepTimer = setInterval(() => {
      steps += 1;
      setFillRatio(
        (current) => current + (creepPlateauRatio - current) * stepShare,
      );
      if (steps >= stepCount) {
        clearInterval(stepTimer);
        setCrawling(true);
      }
    }, stepMs);

    return () => {
      clearTimeout(startTimer);
      clearInterval(stepTimer);
    };
  }, [loading, expectedDurationMs]);

  useEffect(() => {
    if (loading) return undefined;

    // A ring mounted at rest has nothing to complete. Otherwise the operation
    // is over: close the ring, still crawling — stopping would snap the
    // segment back to 12 o'clock while it is visible — then fade it out.
    setFillRatio((current) => (current === 0 ? 0 : 1));
    const fadeTimer = setTimeout(() => {
      setHidden(true);
    }, animationDurationsMs.progress);
    const resetTimer = setTimeout(() => {
      setCrawling(false);
      setFillRatio(0);
    }, indeterminateCircularProgressExitDurationMs);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(resetTimer);
    };
  }, [loading]);

  return { fillRatio, crawling, hidden };
}

export function IndeterminateCircularProgress({
  loading,
  expectedDurationMs,
  accent,
  size = "md",
  ...a11yProps
}: IndeterminateCircularProgressProps): ReactNode {
  const { fillRatio, crawling, hidden } = useCreepingFill(
    loading,
    expectedDurationMs,
  );

  return (
    <Ring
      {...a11yProps}
      value={undefined}
      fillRatio={fillRatio}
      hidden={hidden}
      crawling={crawling}
      accent={accent}
      size={size}
    />
  );
}
