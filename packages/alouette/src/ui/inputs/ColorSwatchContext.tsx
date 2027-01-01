import { createContext, use } from "react";
import { createSelectionContext } from "../selection/SelectionContext";
import { isHexColor } from "./swatchInk";

export const {
  SelectionContextProvider: ColorSwatchContextProvider,
  useSelection: useColorSwatchContext,
} = createSelectionContext(
  "ColorSwatch must be rendered inside a ColorSwatchPicker.",
);

/** Declares the value of a swatch to its picker, until the returned call. */
export type RegisterSwatchValue = (value: string) => () => void;

export const RegisterSwatchValueContext = createContext<
  RegisterSwatchValue | undefined
>(undefined);

/** `undefined` until the swatches have declared theirs: on the server. */
export const SwatchValuesContext = createContext<readonly string[] | undefined>(
  undefined,
);

/** The value of the picker when it is a color that none of its swatches has. */
export function useCustomColor(): string | undefined {
  const { value } = useColorSwatchContext();
  const swatchValues = use(SwatchValuesContext);
  if (value === undefined || swatchValues === undefined) return undefined;
  return isHexColor(value) && !swatchValues.includes(value) ? value : undefined;
}
