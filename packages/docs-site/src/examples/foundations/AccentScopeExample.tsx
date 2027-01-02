import { AccentScope, Button, Text, View } from "alouette";
import type { ReactNode } from "react";

export function AccentScopeExample(): ReactNode {
  return (
    <AccentScope accent="danger">
      <View className="items-start gap-sm">
        <Text className="font-body-bold text-accent">The payment failed</Text>
        <Button text="Try again" />
      </View>
    </AccentScope>
  );
}
