import { ChartLegend } from "alouette";
import type { ReactNode } from "react";

export function ChartLegendExample(): ReactNode {
  return (
    <ChartLegend
      aria-label="Pull requests"
      entries={[
        { key: "open", label: "Open", colorClassName: "bg-mark-info" },
        { key: "merged", label: "Merged", colorClassName: "bg-mark-success" },
        { key: "closed", label: "Closed", colorClassName: "bg-mark-neutral" },
      ]}
    />
  );
}
