/**
 * What the shares of a full bar add up to. Large, since a flex container whose
 * `flex-grow`s add up to less than 1 is not filled.
 */
export const fullBarShare = 1000;

/** From there the gaps would take the room of the parts on a phone. */
const maxSeparatedParts = 40;

export interface BreakdownLayout<Part> {
  /** The parts that are not empty, with their share of a full bar. */
  drawnParts: { part: Part; share: number }[];
  /** What is left of a full bar. */
  restShare: number;
  /** Too many parts for a gap between each: they are joined. */
  joined: boolean;
}

function amountOf(value: number | undefined): number {
  return value !== undefined && Number.isFinite(value) && value > 0 ? value : 0;
}

export function layOutBreakdown<Part extends { value: number }>(
  parts: readonly Part[],
  max?: number,
): BreakdownLayout<Part> {
  const filledParts = parts.filter(({ value }) => amountOf(value) > 0);
  const total = filledParts.reduce((sum, { value }) => sum + value, 0);
  const fullValue = Math.max(total, amountOf(max));
  const shareOf = (value: number): number => (value / fullValue) * fullBarShare;
  return {
    drawnParts: filledParts.map((part) => ({
      part,
      share: shareOf(part.value),
    })),
    restShare: fullValue > 0 ? shareOf(fullValue - total) : fullBarShare,
    joined: filledParts.length > maxSeparatedParts,
  };
}
