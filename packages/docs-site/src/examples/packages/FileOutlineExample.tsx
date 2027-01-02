import { Box } from "alouette";
import { FileOutline } from "alouette-file-tree";
import { type ReactNode, useState } from "react";

export function FileOutlineExample(): ReactNode {
  const [shownPath, setShownPath] = useState<string | null>(null);

  return (
    <Box className="surface surface-sm">
      <FileOutline
        aria-label="Files in reading order"
        groups={[
          {
            id: "ui",
            title: "packages/ui",
            folder: "packages/ui",
            files: [
              {
                path: "packages/ui/src/Form.tsx",
                nested: [{ path: "packages/ui/src/Form.test.tsx" }],
              },
              { path: "packages/ui/src/Button.tsx" },
            ],
          },
          {
            id: "docs",
            title: "docs",
            folder: "docs",
            files: [{ path: "docs/forms.md" }],
          },
        ]}
        selectedPath={shownPath}
        onSelect={setShownPath}
      />
    </Box>
  );
}
