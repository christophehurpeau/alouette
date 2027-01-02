import { Button, View } from "alouette";
import type { ReactNode } from "react";

export function ButtonVariantsExample(): ReactNode {
  return (
    <View className="flex-row flex-wrap gap-sm">
      <Button text="tonal" />
      <Button variant="filled" text="filled" />
      <Button accent="neutral" variant="soft" text="neutral soft" />
      <Button variant="outlined" text="outlined" />
    </View>
  );
}
