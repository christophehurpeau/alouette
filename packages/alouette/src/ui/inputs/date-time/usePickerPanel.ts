import { useId, useState } from "react";

export interface PickerPanelState {
  open: boolean;
  panelId: string;
  openPanel: () => void;
  closePanel: () => void;
  togglePanel: () => void;
}

export function usePickerPanel(
  onClose: (() => void) | undefined,
): PickerPanelState {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const openPanel = (): void => {
    setOpen(true);
  };
  const closePanel = (): void => {
    setOpen(false);
    onClose?.();
  };
  return {
    open,
    panelId,
    openPanel,
    closePanel,
    togglePanel: open ? closePanel : openPanel,
  };
}
