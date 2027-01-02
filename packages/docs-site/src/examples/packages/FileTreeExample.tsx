import { Box } from "alouette";
import { FileTree } from "alouette-file-tree";
import { type ReactNode, useState } from "react";

export function FileTreeExample(): ReactNode {
  const [openPath, setOpenPath] = useState<string | null>("src/index.ts");

  return (
    <Box className="surface surface-sm h-[360px]">
      <FileTree
        aria-label="Files"
        paths={[
          "src/index.ts",
          "src/ui/Button.tsx",
          "src/ui/Select.tsx",
          "package.json",
          "README.md",
        ]}
        selectedPath={openPath}
        onSelect={setOpenPath}
      />
    </Box>
  );
}
