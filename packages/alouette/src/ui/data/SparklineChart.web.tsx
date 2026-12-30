import type { ReactNode } from "react";
import {
  type SparklineChartProps,
  sparklineAreaOpacity,
  sparklineMarkedPointDiameter,
  sparklinePointDiameter,
  sparklineStrokeWidth,
} from "./SparklineChart.shared";
import {
  type SparklinePoint,
  computeSparklineGeometry,
} from "./sparklineGeometry";

interface DotsProps {
  points: readonly SparklinePoint[];
  diameter: number;
}

/** Round caps on lines without length: a `circle` would stretch with the
 * viewBox, a stroke does not scale. */
function Dots({ points, diameter }: DotsProps): ReactNode {
  return (
    <path
      d={points.map(({ x, y }) => `M${x} ${y}h0`).join("")}
      fill="none"
      stroke="currentColor"
      strokeWidth={diameter}
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
    />
  );
}

/**
 * Drawn in a viewBox stretched to the box, so nothing is measured and a
 * prerendered page is right at any size. The svg is inset by 3px, over which
 * the stroke and the dots spill: the inset stays the same however it stretches.
 */
export function SparklineChart({
  area,
  ...geometryOptions
}: SparklineChartProps): ReactNode {
  const { linePath, areaPath, isolatedPoints, markedPoint } =
    computeSparklineGeometry({
      ...geometryOptions,
      width: 100,
      height: 100,
      inset: 0,
    });

  return (
    <svg
      aria-hidden
      className="absolute left-[3px] top-[3px] h-[calc(100%-6px)] w-[calc(100%-6px)] overflow-visible text-accent"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      {area && areaPath ? (
        <path
          d={areaPath}
          fill="currentColor"
          fillOpacity={sparklineAreaOpacity}
        />
      ) : null}
      {linePath ? (
        <path
          d={linePath}
          fill="none"
          stroke="currentColor"
          strokeWidth={sparklineStrokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}
      {isolatedPoints.length > 0 ? (
        <Dots points={isolatedPoints} diameter={sparklinePointDiameter} />
      ) : null}
      {markedPoint ? (
        <Dots points={[markedPoint]} diameter={sparklineMarkedPointDiameter} />
      ) : null}
    </svg>
  );
}
