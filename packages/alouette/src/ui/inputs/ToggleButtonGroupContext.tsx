import { createMultiSelectionContext } from "../selection/MultiSelectionContext";

export const {
  MultiSelectionContextProvider: ToggleButtonGroupContextProvider,
  useMultiSelection: useToggleButtonGroupContext,
} = createMultiSelectionContext(
  "ToggleButtonGroupItem must be rendered inside a ToggleButtonGroup.",
);
