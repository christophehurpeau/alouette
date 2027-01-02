import { Radio, RadioGroup, Text, View } from "alouette";
import { type ReactNode, useId } from "react";

export function RadioExample(): ReactNode {
  const labelId = useId();
  return (
    <View className="gap-xxs">
      <Text nativeID={labelId} className="font-body-bold">
        Send a summary
      </Text>
      <RadioGroup aria-labelledby={labelId} defaultValue="week">
        <Radio value="day" label="Every day" />
        <Radio value="week" label="Every week" />
        <Radio value="month" label="Every month" />
      </RadioGroup>
    </View>
  );
}
