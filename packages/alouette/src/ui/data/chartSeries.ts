/**
 * What one color stands for in a chart. Defined once by the app, and given to
 * the chart and to its `ChartLegend`, so the name, the color and the order
 * cannot differ between them.
 */
export interface ChartSeries {
  /** Unique in the chart. */
  key: string;
  /** Its name, translated by the app: "Merged". */
  label: string;
  /**
   * Its color, as a `bg-*` class written in full: `bg-mark-brand`. It follows the
   * series, never its rank.
   */
  colorClassName: string;
}
