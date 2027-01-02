import { CheckboxButton, View } from "alouette";
import type { ReactNode } from "react";

export function CheckboxButtonExample(): ReactNode {
  return (
    <View className="flex-row flex-wrap gap-xs">
      <CheckboxButton defaultChecked label="Autosave" />
      <CheckboxButton label="Show archived" />
    </View>
  );
}
