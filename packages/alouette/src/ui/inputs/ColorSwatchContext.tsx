import { createSelectionContext } from "../selection/SelectionContext";

export const {
  SelectionContextProvider: ColorSwatchContextProvider,
  useSelection: useColorSwatchContext,
} = createSelectionContext(
  "ColorSwatch must be rendered inside a ColorSwatchPicker.",
);
