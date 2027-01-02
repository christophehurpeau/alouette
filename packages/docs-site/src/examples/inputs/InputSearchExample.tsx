import { InputSearch } from "alouette";
import { type ReactNode, useState } from "react";

export function InputSearchExample(): ReactNode {
  const [query, setQuery] = useState("");
  return (
    <InputSearch
      aria-label="Search projects"
      placeholder="Search projects"
      value={query}
      onValueChange={setQuery}
    />
  );
}
