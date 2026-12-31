export type StatTrendDirection = "down" | "flat" | "up";
export type StatTrendSentiment = "negative" | "neutral" | "positive";

export interface StatTrendSummary {
  direction: StatTrendDirection;
  sentiment: StatTrendSentiment;
  label: string;
}

/** `"up 12% vs last month, positive"`: a neutral trend has no verdict to add. */
export function statTrendAriaLabel({
  direction,
  sentiment,
  label,
}: StatTrendSummary): string {
  const movement = `${direction} ${label}`;
  return sentiment === "neutral" ? movement : `${movement}, ${sentiment}`;
}
