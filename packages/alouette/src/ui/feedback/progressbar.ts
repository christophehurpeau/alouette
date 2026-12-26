export interface ProgressLabelProps {
  /** Names the indicator for assistive tech: what is progressing ("Uploading
   * photo"). */
  "aria-label"?: string;
  /** The `nativeID` of a visible text naming the indicator, in place of
   * `aria-label`. */
  "aria-labelledby"?: string;
}

export function clampProgress(progress: number): number {
  return Math.min(Math.max(progress, 0), 100);
}
