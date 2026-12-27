import type { ComponentRef, ReactNode, RefObject } from "react";
import type { View as RNView } from "react-native";
import type { AccentOrNeutral } from "../../../core/AlouetteConfig";
import { Button } from "../../actions/Button";
import { Box } from "../../containers/Box";
import { Popover, type PopoverProps } from "../../containers/Popover";
import { View } from "../../primitives/View";
import { type Focusable, usePanelFocus } from "./usePanelFocus";

export interface PickerPanelLabelProps {
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

interface PickerPanelContentProps extends PickerPanelLabelProps {
  id: string;
  accent: AccentOrNeutral;
  openerRef: RefObject<Focusable | null>;
  clearLabel: string;
  doneLabel?: string;
  onClear?: () => void;
  onDone: () => void;
  children: ReactNode;
}

function PickerPanelContent({
  id,
  accent,
  openerRef,
  clearLabel,
  doneLabel,
  onClear,
  onDone,
  children,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
}: PickerPanelContentProps): ReactNode {
  const panelRef = usePanelFocus(openerRef);
  return (
    <View ref={panelRef} className="py-xxs">
      <Box
        id={id}
        role="dialog"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        className="surface-popover gap-xs"
      >
        {children}
        {onClear === undefined && doneLabel === undefined ? null : (
          <View className="flex-row justify-end gap-xs">
            {onClear === undefined ? null : (
              <Button
                accent="neutral"
                variant="soft"
                size="sm"
                text={clearLabel}
                onPress={onClear}
              />
            )}
            {doneLabel === undefined ? null : (
              <Button
                accent={accent}
                size="sm"
                text={doneLabel}
                onPress={onDone}
              />
            )}
          </View>
        )}
      </Box>
    </View>
  );
}

export interface PickerPanelProps
  extends PickerPanelContentProps, Pick<PopoverProps, "align"> {
  open: boolean;
  anchorRef: RefObject<ComponentRef<typeof RNView> | null>;
  onClose: () => void;
}

/** What a date or time field opens: anchored on web, an overlay on native. */
export function PickerPanel({
  open,
  anchorRef,
  align,
  onClose,
  ...contentProps
}: PickerPanelProps): ReactNode {
  return (
    // Neutral: the field's accent, danger while invalid, is not the picker's.
    <Popover
      open={open}
      anchorRef={anchorRef}
      align={align}
      width="content"
      accent="neutral"
      onClose={onClose}
    >
      <PickerPanelContent {...contentProps} />
    </Popover>
  );
}
