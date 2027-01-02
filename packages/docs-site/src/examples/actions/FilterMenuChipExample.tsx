import { FilterMenuChip, Menu, MenuItem } from "alouette";
import { type ReactNode, useState } from "react";

export function FilterMenuChipExample(): ReactNode {
  const [author, setAuthor] = useState<string>();
  return (
    <Menu
      label="Author"
      align="start"
      render={(trigger) => (
        <FilterMenuChip
          {...trigger}
          label="Author"
          value={author}
          placeholder="Any"
        />
      )}
    >
      <MenuItem
        checked={author === undefined}
        label="Any author"
        onPress={() => {
          setAuthor(undefined);
        }}
      />
      <MenuItem
        checked={author === "Alice"}
        label="Alice"
        onPress={() => {
          setAuthor("Alice");
        }}
      />
      <MenuItem
        checked={author === "Bob"}
        label="Bob"
        onPress={() => {
          setAuthor("Bob");
        }}
      />
    </Menu>
  );
}
