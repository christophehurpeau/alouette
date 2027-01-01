export type DecimalSeparator = "." | ",";

/**
 * The decimal separator of a locale, `.` without one. Read off a formatted
 * sample, as in date-time/dateText.ts; a sample in other digits falls back to `.`.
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
