import type { StatGroupProps } from "./statGroupProps";

export type { StatGroupProps } from "./statGroupProps";

/** Web: a `group` named by the label, whose value and trend are read inside. */
export function statGroupProps(labelId: string): StatGroupProps {
  return { role: "group", "aria-labelledby": labelId };
}
