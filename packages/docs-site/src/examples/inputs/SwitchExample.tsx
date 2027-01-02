import { Switch, Text, View } from "alouette";
import { type ReactNode, useId, useState } from "react";

export function SwitchExample(): ReactNode {
  const labelId = useId();
  const [enabled, setEnabled] = useState(true);
  return (
    <View className="w-full max-w-[420px] flex-row items-center justify-between gap-m">
      <Text nativeID={labelId}>Email notifications</Text>
      <Switch
        aria-labelledby={labelId}
        checked={enabled}
        onValueChange={setEnabled}
      />
    </View>
  );
}
