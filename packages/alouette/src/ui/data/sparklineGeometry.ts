export interface SparklinePoint {
  x: number;
  y: number;
}

export interface SparklineGeometryOptions {
  data: readonly (number | null)[];
  /** Size of the drawing, in the units of the returned coordinates. */
  width: number;
  height: number;
  /** Kept free on the four sides, for the stroke and the dots to spill over. */
  inset: number;
  min?: number;
  max?: number;
  showLast: boolean;
}

export interface SparklineGeometry {
  /** One subpath per run of consecutive values, `""` when there is none. */
  linePath: string;
  /** The same runs, closed on the bottom of the drawing. */
  areaPath: string;
  /** Values with a gap on both sides, which no segment reaches. */
  isolatedPoints: SparklinePoint[];
  /** The latest known value, when asked for or when it is the only one. */
  markedPoint: SparklinePoint | undefined;
}

function isPlottable(value: number | null | undefined): value is number {
  return Number.isFinite(value);
}

/** The lowest and highest values, a given bound replacing the data's own. */
export function sparklineDomain(
  values: readonly number[],
  min?: number,
  max?: number,
): { min: number; max: number } {
  let lowest = Infinity;
  let highest = -Infinity;
  for (const value of values) {
    if (value < lowest) lowest = value;
    if (value > highest) highest = value;
  }
  return { min: min ?? lowest, max: max ?? highest };
}

/** Where a value stands in the domain, from 0 at the bottom to 1 at the top. */
export function domainRatio(value: number, min: number, max: number): number {
  // A flat series has no height to scale: it is drawn halfway.
  if (max <= min) return 0.5;
  return Math.min(Math.max((value - min) / (max - min), 0), 1);
}

function round(coordinate: number): number {
  return Math.round(coordinate * 100) / 100;
}

export function buildLinePath(points: readonly SparklinePoint[]): string {
  return points
    .map(({ x, y }, index) => `${index === 0 ? "M" : "L"}${x} ${y}`)
    .join("");
}

export function buildAreaPath(
  points: readonly SparklinePoint[],
  bottom: number,
): string {
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last) return "";
  return `${buildLinePath(points)}L${last.x} ${bottom}L${first.x} ${bottom}Z`;
}

export function computeSparklineGeometry({
  data,
  width,
  height,
  inset,
  min,
  max,
  showLast,
}: SparklineGeometryOptions): SparklineGeometry {
  const values = data.filter(isPlottable);
  const domain = sparklineDomain(values, min, max);
  const innerWidth = Math.max(width - 2 * inset, 0);
  const innerHeight = Math.max(height - 2 * inset, 0);
  const bottom = round(inset + innerHeight);

  const runs: SparklinePoint[][] = [];
  let run: SparklinePoint[] = [];
  for (const [index, value] of data.entries()) {
    if (!isPlottable(value)) {
      run = [];
      continue;
    }
    if (run.length === 0) runs.push(run);
    const xRatio = data.length === 1 ? 0.5 : index / (data.length - 1);
    const yRatio = domainRatio(value, domain.min, domain.max);
    run.push({
      x: round(inset + xRatio * innerWidth),
      y: round(inset + (1 - yRatio) * innerHeight),
    });
  }

  const lines = runs.filter((points) => points.length > 1);
  return {
    linePath: lines.map((points) => buildLinePath(points)).join(""),
    areaPath: lines.map((points) => buildAreaPath(points, bottom)).join(""),
    isolatedPoints: runs.filter((points) => points.length === 1).flat(),
    markedPoint:
      showLast || values.length === 1 ? runs.at(-1)?.at(-1) : undefined,
  };
}
