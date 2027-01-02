import { BreakdownBar, type BreakdownPart, ChartLegend, View } from "alouette";
import type { ReactNode } from "react";

const parts: BreakdownPart[] = [
  {
    key: "photos",
    label: "Photos",
    colorClassName: "bg-mark-brand",
    value: 48,
    valueLabel: "48 GB",
  },
  {
    key: "videos",
    label: "Videos",
    colorClassName: "bg-mark-brand-opposed",
    value: 31,
    valueLabel: "31 GB",
  },
];

export function BreakdownBarExample(): ReactNode {
  return (
    <View className="gap-xs self-stretch">
      <BreakdownBar aria-hidden parts={parts} />
      <ChartLegend entries={parts} />
    </View>
  );
}
