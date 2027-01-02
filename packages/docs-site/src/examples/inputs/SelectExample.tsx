import { Select } from "alouette";
import type { ReactNode } from "react";

export function SelectExample(): ReactNode {
  return (
    <Select
      aria-label="Role"
      placeholder="Role"
      options={[
        { label: "Owner", value: "owner" },
        { label: "Editor", value: "editor" },
        { label: "Viewer", value: "viewer" },
      ]}
    />
  );
}
