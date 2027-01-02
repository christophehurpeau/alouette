import { SectionList, Text, View } from "alouette";
import type { ReactNode } from "react";

export function SectionListExample(): ReactNode {
  return (
    <SectionList
      className="h-[240px] self-stretch"
      sections={[
        { title: "Active", data: ["Website", "Mobile app", "Invoices"] },
        { title: "Archived", data: ["Newsletter", "Old website"] },
      ]}
      keyExtractor={(name) => name}
      renderSectionHeader={({ section }) => (
        <View className="bg-surface py-xs">
          <Text className="font-body-bold text-sm text-muted">
            {section.title}
          </Text>
        </View>
      )}
      renderItem={({ item }) => (
        <View className="py-sm">
          <Text>{item}</Text>
        </View>
      )}
    />
  );
}
