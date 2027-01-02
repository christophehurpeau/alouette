import type { ReactNode } from "react";
import type { IconButtonProps } from "../actions/IconButton";
import { TooltipIconButton } from "../actions/TooltipIconButton";
import { SheetTabShape } from "./SheetTabShape";
import { useSheetWithTabsContext } from "./SheetWithTabsContext";

export interface SheetTabProps extends Pick<
  IconButtonProps,
  "disabled" | "disabledReason" | "icon"
> {
  /** The sheet's `value` while this tab is the one shown. */
  value: string;
  /** Accessible name, shown in a tooltip on web. */
  label: string;
}

/** One of the `tabs` of a `SheetWithTabs`. */
export function SheetTab({
  value,
  label,
  ...buttonProps
}: SheetTabProps): ReactNode {
  const {
    value: shownValue,
    layer,
    onPressTab,
    shownTabId,
    contentId,
  } = useSheetWithTabsContext();
  const shown = shownValue === value;

  if (layer === "shape") return <SheetTabShape shown={shown} />;

  return (
    <TooltipIconButton
      {...buttonProps}
      accent="neutral"
      variant="soft"
      tooltipSide="left"
      aria-label={label}
      aria-expanded={shown}
      // Spread, not written as a prop: react-native's types have no
      // `aria-controls`, which react-native-web forwards.
      {...(shown && { id: shownTabId, "aria-controls": contentId })}
      onPress={() => {
        onPressTab(value);
      }}
    />
  );
}
