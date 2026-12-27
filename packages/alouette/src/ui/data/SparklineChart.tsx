import { type ReactNode, useState } from "react";
import { Circle, Path, Svg } from "react-native-svg";
import { useColorToken } from "../../core/useColorToken";
import { View } from "../primitives/View";
import {
  type SparklineChartProps,
  sparklineAreaOpacity,
  sparklineMarkedPointDiameter,
  sparklinePointDiameter,
  sparklineStrokeWidth,
} from "./SparklineChart.shared";
import { computeSparklineGeometry } from "./sparklineGeometry";

/** Holds the stroke and the largest dot, with or without one, so that the
 * lines of a column agree. The web chart's own inset is in its classes. */
const inset = 3;

interface ChartSize {
  width: number;
  height: number;
}

/**
 * Drawn at the measured size of the box, in its own pixels: react-native-svg
 * clips to the bounds of its view, so the web chart's stretched viewBox, whose
 * stroke spills over, would be cut here.
 */
export function SparklineChart({
  area,
  ...geometryOptions
}: SparklineChartProps): ReactNode {
  const color = useColorToken("text-accent");
  const [size, setSize] = useState<ChartSize>();
  const geometry = size
    ? computeSparklineGeometry({ ...geometryOptions, ...size, inset })
    : undefined;

  return (
    <View
      className="absolute inset-0"
      pointerEvents="none"
      onLayout={({ nativeEvent }) => {
        const { width, height } = nativeEvent.layout;
        setSize((current) =>
          current?.width === width && current.height === height
            ? current
            : { width, height },
        );
      }}
    >
      {size && geometry ? (
        <Svg color={color} width={size.width} height={size.height}>
          {area && geometry.areaPath ? (
            <Path
              d={geometry.areaPath}
              fill="currentColor"
              fillOpacity={sparklineAreaOpacity}
            />
          ) : null}
          {geometry.linePath ? (
            <Path
              d={geometry.linePath}
              fill="none"
              stroke="currentColor"
              strokeWidth={sparklineStrokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}
          {geometry.isolatedPoints.map(({ x, y }) => (
            <Circle
              key={x}
              cx={x}
              cy={y}
              r={sparklinePointDiameter / 2}
              fill="currentColor"
            />
          ))}
          {geometry.markedPoint ? (
            <Circle
              cx={geometry.markedPoint.x}
              cy={geometry.markedPoint.y}
              r={sparklineMarkedPointDiameter / 2}
              fill="currentColor"
            />
          ) : null}
        </Svg>
      ) : null}
    </View>
  );
}
