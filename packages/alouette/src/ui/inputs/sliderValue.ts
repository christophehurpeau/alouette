/** The values a thumb can take: `max` is one of them even off the step grid. */
export interface SliderRange {
  min: number;
  max: number;
  /** Greater than 0. */
  step: number;
}

// 0.3 / 0.1 is 2.9999999999999996: a value this close to a step is on it.
const stepIndexTolerance = 1e-6;

function countDecimals(value: number): number {
  const [mantissa = "", exponent = "0"] = String(value).split("e");
  const decimals = mantissa.split(".")[1]?.length ?? 0;
  return Math.max(0, decimals - Number(exponent));
}

function valueAtStepIndex(
  index: number,
  { min, step }: Pick<SliderRange, "min" | "step">,
): number {
  // 0.1 * 3 is 0.30000000000000004: the value has the decimals of the grid.
  const decimals = Math.max(countDecimals(min), countDecimals(step));
  return Number((min + index * step).toFixed(decimals));
}

export function clampValue(
  value: number,
  { min, max }: Pick<SliderRange, "max" | "min">,
): number {
  return Math.max(min, Math.min(max, value));
}

/** The closest value the thumb can take. */
export function snapValue(value: number, range: SliderRange): number {
  const clamped = clampValue(value, range);
  const snapped = valueAtStepIndex(
    Math.round((clamped - range.min) / range.step),
    range,
  );
  return snapped > range.max ||
    range.max - clamped < Math.abs(snapped - clamped)
    ? range.max
    : snapped;
}

/** Where a value sits on the track, from 0 to 1. */
export function ratioOfValue(
  value: number,
  range: Pick<SliderRange, "max" | "min">,
): number {
  const { min, max } = range;
  if (max <= min) return 0;
  return (clampValue(value, range) - min) / (max - min);
}

/** The value at a point of the track; a point past an end is that end. */
export function valueAtRatio(ratio: number, range: SliderRange): number {
  return snapValue(range.min + ratio * (range.max - range.min), range);
}

/**
 * The value `count` steps away, backward when negative. From a value between
 * two steps, the first one goes to the next step in that direction.
 */
export function stepValue(
  value: number,
  count: number,
  range: SliderRange,
): number {
  const index = (value - range.min) / range.step;
  const closestIndex = Math.round(index);
  const isOnStep = Math.abs(index - closestIndex) < stepIndexTolerance;
  const passedIndex = count > 0 ? Math.floor(index) : Math.ceil(index);
  return clampValue(
    valueAtStepIndex((isOnStep ? closestIndex : passedIndex) + count, range),
    range,
  );
}

/** A tenth of the range, in whole steps. */
function countLargeSteps({ min, max, step }: SliderRange): number {
  return Math.max(1, Math.round((max - min) / 10 / step));
}

/** `undefined` for a key that does not move a slider. */
export function valueAfterKey(
  key: string,
  value: number,
  range: SliderRange,
): number | undefined {
  switch (key) {
    case "ArrowRight":
    case "ArrowUp":
      return stepValue(value, 1, range);
    case "ArrowLeft":
    case "ArrowDown":
      return stepValue(value, -1, range);
    case "PageUp":
      return stepValue(value, countLargeSteps(range), range);
    case "PageDown":
      return stepValue(value, -countLargeSteps(range), range);
    case "Home":
      return range.min;
    case "End":
      return range.max;
    default:
      return undefined;
  }
}

export interface SliderAriaValue {
  "aria-valuemin": number;
  "aria-valuemax": number;
  "aria-valuenow": number;
  "aria-valuetext": string | undefined;
}

/**
 * React Native keeps the integer part of the three numbers. A slider with
 * decimals is announced by its text there, over a percentage.
 */
export function integerAriaValue(
  value: number,
  { min, max }: Pick<SliderRange, "max" | "min">,
  text: string | undefined,
): SliderAriaValue {
  return [value, min, max].every(Number.isInteger)
    ? {
        "aria-valuemin": min,
        "aria-valuemax": max,
        "aria-valuenow": value,
        "aria-valuetext": text,
      }
    : {
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-valuenow": Math.round(ratioOfValue(value, { min, max }) * 100),
        "aria-valuetext": text ?? String(value),
      };
}
