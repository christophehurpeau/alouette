import { Button, GlowBackground, Text, View } from "alouette";
import type { ReactNode } from "react";

export function GlowBackgroundExample(): ReactNode {
  return (
    <View className="relative h-[480px] bg-screen">
      <GlowBackground accent="brand" secondaryAccent="info" />
      <View className="grow flex-center gap-l p-m">
        <Text className="font-heading-extrabold text-3xl text-center">
          Notes for the whole team
        </Text>
        <Button variant="filled" text="Get started" />
      </View>
    </View>
  );
}
