import { Icon, PressableBox, Text } from "alouette";
import { FileTextRegularIcon } from "alouette-icons/phosphor-icons/FileText";
import type { ReactNode } from "react";

export function PressableBoxExample(): ReactNode {
  return (
    <PressableBox className="surface-sm w-[240px] gap-m">
      <Icon icon={<FileTextRegularIcon />} size={32} />
      <Text className="font-body-bold">report.pdf</Text>
      <Text className="text-sm">Open</Text>
    </PressableBox>
  );
}
