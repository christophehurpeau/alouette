import type { SparklineGeometryOptions } from "./sparklineGeometry";

export const sparklineStrokeWidth = 1.5;
export const sparklineAreaOpacity = 0.15;
/** Dot of a value between two gaps: enough to be seen, short of the marked one. */
export const sparklinePointDiameter = 3;
export const sparklineMarkedPointDiameter = 5;

export interface SparklineChartProps extends Pick<
  SparklineGeometryOptions,
  "data" | "max" | "min" | "showLast"
> {
  area: boolean;
}
