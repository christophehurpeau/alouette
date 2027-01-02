import { Disclosure, Paragraph, Text, View } from "alouette";
import type { ReactNode } from "react";

export function DisclosureInTextExample(): ReactNode {
  return (
    <View className="gap-xs">
      <Paragraph>The project is archived after 90 days.</Paragraph>
      <Disclosure
        guide
        size="sm"
        labelClassName="text-base text-sharp"
        label={<Text className="font-body-bold">What is kept</Text>}
      >
        <Paragraph>
          The files and the history are kept. The access rights are removed, and
          have to be given again when the project is restored.
        </Paragraph>
      </Disclosure>
      <Paragraph>Its owner can restore it at any time.</Paragraph>
    </View>
  );
}
