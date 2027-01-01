export interface NumberBounds {
  min?: number;
  max?: number;
}

/** Decimals of the shortest decimal writing of a number: 2 for `0.25`. */
export function countDecimals(value: number): number {
  const [mantissa = "", exponent = "0"] = String(value).split("e");
  const fraction = mantissa.split(".")[1] ?? "";
  return Math.max(0, fraction.length - Number(exponent));
}

export type DecimalSeparator = "." | ",";

/**
 * The decimal separator of a locale, `.` without one. Read off a formatted
 * sample, as in dateText.ts; a sample in other digits falls back to `.`.
 */
export function readDecimalSeparator(
  locale: string | undefined,
): DecimalSeparator {
  if (locale === undefined) return ".";
  const sample = new Intl.NumberFormat(locale, {
    numberingSystem: "latn",
  }).format(1.5);
  return sample === "1,5" ? "," : ".";
}

function formatPlainNumber(value: number): string {
  const [mantissa = "", exponent] = String(value).split("e");
  if (exponent === undefined) return mantissa;
  const sign = value < 0 ? "-" : "";
  const digits = mantissa.replace(/[-.]/g, "");
  const shift = Number(exponent);
  return shift < 0
    ? `${sign}0.${"0".repeat(-shift - 1)}${digits}`
    : `${sign}${digits.padEnd(shift + 1, "0")}`;
}

/**
 * Plain decimal writing, without grouping, and never `1e-7`, which the field
 * could not read back.
 */
export function formatNumber(
  value: number,
  decimalSeparator: DecimalSeparator = ".",
): string {
  return formatPlainNumber(value).replace(".", decimalSeparator);
}

/**
 * Reads a typed number, `.` or `,` marking the decimals and the spaces of a
 * pasted `1 000` left out. `null` when the text is not a number.
 */
export function parseNumber(text: string): number | null {
  const compact = text.replace(/\s/g, "").replace(",", ".");
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(compact)) return null;
  const value = Number(compact);
  if (!Number.isFinite(value)) return null;
  return value === 0 ? 0 : value;
}

export function clampNumber(value: number, { min, max }: NumberBounds): number {
  const atMost = max === undefined ? value : Math.min(value, max);
  return min === undefined ? atMost : Math.max(atMost, min);
}

export interface StepNumberParams extends NumberBounds {
  /** `null`, an empty field, steps onto 0, or onto the bound closest to it. */
  value: number | null;
  step: number;
  /** How many steps to move by, negative to go down. */
  count: number;
}

/** The most decimals `toFixed` accepts. */
const maxFixedDecimals = 100;

function roundToDecimals(value: number, decimals: number): number {
  if (decimals > maxFixedDecimals) return value;
  return Number(value.toFixed(decimals));
}

/**
 * Moves by whole steps, without the binary noise of `0.1 + 0.2`. A step past
 * the largest number, with no bound to stop at, leaves the value as it is.
 */
export function stepNumber({
  value,
  step,
  count,
  ...bounds
}: StepNumberParams): number {
  if (value === null) return clampNumber(0, bounds);
  const decimals = Math.max(countDecimals(value), countDecimals(step));
  const next = roundToDecimals(value + step * count, decimals);
  const clamped = clampNumber(next === 0 ? 0 : next, bounds);
  return Number.isFinite(clamped) ? clamped : value;
}
