import { Checkbox, StableAccentScope, Text, View } from "alouette";
import { type ReactNode, useState } from "react";

export function StableAccentScopeExample(): ReactNode {
  const [withFiles, setWithFiles] = useState(false);

  return (
    <StableAccentScope accent={withFiles ? "danger" : undefined}>
      <View className="items-start gap-xs">
        <Text className="font-body-bold text-accent">
          {withFiles ? "Deletes the project and its files" : "Keeps the files"}
        </Text>
        <Checkbox
          label="Delete the files"
          checked={withFiles}
          onValueChange={setWithFiles}
        />
      </View>
    </StableAccentScope>
  );
}
