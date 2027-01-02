import { Text, View } from "alouette";
import { FileTypeIcon } from "alouette-file-tree";
import type { ReactNode } from "react";

interface FileNameProps {
  path: string;
}

function FileName({ path }: FileNameProps): ReactNode {
  return (
    <View className="flex-row items-center gap-xs">
      <FileTypeIcon path={path} />
      <Text>{path}</Text>
    </View>
  );
}

export function FileTypeIconExample(): ReactNode {
  return (
    <View className="gap-xs">
      <FileName path="Button.tsx" />
      <FileName path="Button.test.tsx" />
      <FileName path="package.json" />
      <FileName path="README.md" />
    </View>
  );
}
