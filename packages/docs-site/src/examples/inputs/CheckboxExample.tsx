import { Checkbox, CheckboxGroup, Text, View } from "alouette";
import { type ReactNode, useId } from "react";

export function CheckboxExample(): ReactNode {
  const labelId = useId();
  return (
    <View className="gap-m">
      <View className="gap-xxs">
        <Text nativeID={labelId} className="font-body-bold">
          Notify me by
        </Text>
        <CheckboxGroup aria-labelledby={labelId} defaultValues={["email"]}>
          <Checkbox value="email" label="Email" />
          <Checkbox value="sms" label="SMS" />
        </CheckboxGroup>
      </View>
      <Checkbox label="I accept the terms" />
    </View>
  );
}
