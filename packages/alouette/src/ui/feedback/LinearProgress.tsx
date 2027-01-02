import type { ReactNode } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { AccentScope } from "../containers/AccentScope";
import { View } from "../primitives/View";
import { type ProgressLabelProps, clampProgress } from "./progressbar";
import { useSimulatedProgress } from "./useSimulatedProgress";

export type LinearProgressSize = "lg" | "md" | "sm" | "xs";

const track = tv({
  base: "absolute inset-x-0 top-0 z-10 overflow-hidden transition-opacity duration-fade",
  variants: {
    size: {
      xs: "h-[2px]",
      sm: "h-[4px]",
      md: "h-[6px]",
      lg: "h-[8px]",
    },
    hidden: {
      true: "opacity-0",
      false: "opacity-100",
    },
  },
  defaultVariants: { size: "md", hidden: false },
});

interface LinearProgressBarProps extends ProgressLabelProps {
  /** `undefined` while indeterminate, announced as busy instead. */
  value: number | undefined;
  fill: number;
  hidden: boolean;
  accent?: Accent;
  size: LinearProgressSize;
}

function LinearProgressBar({
  value,
  fill,
  hidden,
  accent: accentProp,
  size,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: LinearProgressBarProps): ReactNode {
  const accent = useAccentOrInheritedOrBrand(accentProp);
  return (
    <AccentScope accent={accent}>
      <View
        pointerEvents="none"
        role="progressbar"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-hidden={hidden}
        aria-valuemin={value === undefined ? undefined : 0}
        aria-valuemax={value === undefined ? undefined : 100}
        aria-valuenow={value === undefined ? undefined : Math.round(value)}
        className={track({ size, hidden })}
      >
        <View
          className="h-full bg-accent transition-[width] duration-progress ease-out"
          style={{ width: `${fill}%` }}
        />
      </View>
    </AccentScope>
  );
}

export interface LinearProgressProps extends ProgressLabelProps {
  /** Known completion percentage, 0-100. For an unknown percentage (e.g.
   * reconnecting, page transitions), use `IndeterminateLinearProgress` instead. */
  progress: number;
  /** Fades the bar out, and hides it from assistive tech. */
  hidden?: boolean;
  /** Defaults to the inherited accent, or `brand` outside an accent scope. */
  accent?: Accent;
  /** Thickness: `xs` 2px, `sm` 4px, `md` 6px (the default), `lg` 8px. */
  size?: LinearProgressSize;
}

export function LinearProgress({
  progress,
  hidden = false,
  accent,
  size = "md",
  ...labelProps
}: LinearProgressProps): ReactNode {
  const clampedProgress = clampProgress(progress);
  return (
    <LinearProgressBar
      value={clampedProgress}
      fill={clampedProgress}
      hidden={hidden}
      accent={accent}
      size={size}
      {...labelProps}
    />
  );
}

export interface IndeterminateLinearProgressProps extends ProgressLabelProps {
  /** Whether an operation is in progress. The bar creeps toward 100% while
   * `true`, then completes and fades out once `false`. */
  loading: boolean;
  /** Defaults to the inherited accent, or `brand` outside an accent scope. */
  accent?: Accent;
  /** Thickness: `xs` 2px, `sm` 4px, `md` 6px (the default), `lg` 8px. */
  size?: LinearProgressSize;
}

export function IndeterminateLinearProgress({
  loading,
  accent,
  size = "md",
  ...labelProps
}: IndeterminateLinearProgressProps): ReactNode {
  const { progress, hidden } = useSimulatedProgress(loading);

  return (
    <LinearProgressBar
      value={undefined}
      fill={progress}
      hidden={hidden}
      accent={accent}
      size={size}
      {...labelProps}
    />
  );
}
