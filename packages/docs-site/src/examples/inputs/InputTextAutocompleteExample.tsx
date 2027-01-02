import { InputTextAutocomplete } from "alouette";
import type { ReactNode } from "react";

export function InputTextAutocompleteExample(): ReactNode {
  return (
    <InputTextAutocomplete
      aria-label="City"
      placeholder="City"
      options={[
        { label: "Berlin", value: "berlin" },
        { label: "Brussels", value: "brussels" },
        { label: "Lisbon", value: "lisbon" },
        { label: "Madrid", value: "madrid" },
        { label: "Paris", value: "paris" },
      ]}
    />
  );
}
