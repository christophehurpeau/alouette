import { EmptyState } from "alouette";
import { FolderRegularIcon } from "alouette-icons/phosphor-icons/Folder";
import type { ReactNode } from "react";

export function EmptyStateExample(): ReactNode {
  return (
    <EmptyState icon={<FolderRegularIcon />} title="No project">
      The projects you create or are invited to are listed here.
    </EmptyState>
  );
}
