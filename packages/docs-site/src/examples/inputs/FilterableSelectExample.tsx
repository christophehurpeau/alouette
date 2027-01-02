import { FilterableSelect } from "alouette";
import type { ReactNode } from "react";

export function FilterableSelectExample(): ReactNode {
  return (
    <FilterableSelect
      aria-label="Country"
      placeholder="Country"
      filterPlaceholder="Filter countries"
      options={[
        { label: "Austria", value: "AT" },
        { label: "Belgium", value: "BE" },
        { label: "Denmark", value: "DK" },
        { label: "Finland", value: "FI" },
        { label: "France", value: "FR" },
        { label: "Germany", value: "DE" },
        { label: "Ireland", value: "IE" },
        { label: "Italy", value: "IT" },
        { label: "Portugal", value: "PT" },
        { label: "Spain", value: "ES" },
        { label: "Sweden", value: "SE" },
      ]}
    />
  );
}
