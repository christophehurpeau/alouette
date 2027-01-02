import { Paragraph, Text, View } from "alouette";
import type { ReactNode } from "react";

export function TextExample(): ReactNode {
  return (
    <View className="gap-xs">
      <Text className="font-heading-bold text-xl">Website</Text>
      <Text className="text-sm text-muted">Updated on 12 August</Text>
      <Paragraph>
        The home page and the pricing page are ready. The sign-up form is{" "}
        <Text className="font-body-bold">in review</Text>.
      </Paragraph>
    </View>
  );
}
