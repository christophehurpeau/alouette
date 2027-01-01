const maxIntervals = 4;
const stepFactors = [1, 2, 5];
/** How many larger steps are tried for texts that differ. */
const maxTriedSteps = 6;

/** Sums of decimals drift: 3 × 0.1 is not 0.3. */
function roundOff(value: number): number {
  return Number(value.toPrecision(12));
}

/** Round steps, from the smallest that reaches `max` in four intervals. */
function listSteps(max: number, isWhole: boolean): number[] {
  const firstExponent = Math.floor(Math.log10(max / maxIntervals));
  const steps: number[] = [];
  for (let exponent = firstExponent; steps.length < maxTriedSteps; exponent++) {
    for (const factor of stepFactors) {
      const step = roundOff(factor * 10 ** exponent);
      if (isWhole && step < 1) continue;
      if (Math.ceil(roundOff(max / step)) <= maxIntervals) steps.push(step);
    }
  }
  return steps;
}

function ticksOf(max: number, step: number): number[] {
  const intervals = Math.ceil(roundOff(max / step));
  return Array.from({ length: intervals + 1 }, (_, index) =>
    roundOff(index * step),
  );
}

/**
 * The values an axis draws a line at, from 0 to the first one that reaches every
 * value: 1, 2 or 5 times a power of ten apart, whole when the values are. The
 * step grows while two ticks read the same ("2 GB" and "2 GB").
 */
export function computeValueTicks(
  values: readonly number[],
  formatTick: (value: number) => string,
  /** Held by the axis too, without a say on its steps: an average is rarely whole. */
  lineValues: readonly number[] = [],
): number[] {
  const knownValues = values.filter((value) => Number.isFinite(value));
  const max = Math.max(
    0,
    ...knownValues,
    ...lineValues.filter((value) => Number.isFinite(value)),
  );
  if (max === 0) return [0, 1];
  const candidates = listSteps(
    max,
    knownValues.every((value) => Number.isInteger(value)),
  ).map((step) => ticksOf(max, step));
  return (
    candidates.find(
      (ticks) => new Set(ticks.map(formatTick)).size === ticks.length,
    ) ?? candidates[0]!
  );
}
