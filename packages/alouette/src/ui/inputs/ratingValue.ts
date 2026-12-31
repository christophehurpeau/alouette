export type StarFill = "empty" | "full" | "half";

/** The stars of a score out of `max`: 1 to `max`. */
export function listStars(max: number): number[] {
  return Array.from({ length: max }, (_, index) => index + 1);
}

/** How the `star`th one shows a score, which rounds to the nearest half. */
export function getStarFill(value: number, star: number): StarFill {
  const roundedValue = Math.round(value * 2) / 2;
  if (roundedValue >= star) return "full";
  return roundedValue >= star - 0.5 ? "half" : "empty";
}

/** "4.3 out of 5": an average is spoken with one decimal at most. */
export function getRatingLabel(value: number, max: number): string {
  return `${Math.round(value * 10) / 10} out of ${max}`;
}
