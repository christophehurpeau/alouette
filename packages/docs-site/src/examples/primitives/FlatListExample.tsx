import { FlatList, Separator, Text, View } from "alouette";
import type { ReactNode } from "react";

export function FlatListExample(): ReactNode {
  return (
    <FlatList
      className="h-[240px] self-stretch"
      data={["Ada", "Alan", "Barbara", "Edsger", "Frances", "Grace", "Ken"]}
      keyExtractor={(name) => name}
      ItemSeparatorComponent={Separator}
      renderItem={({ item }) => (
        <View className="py-sm">
          <Text>{item}</Text>
        </View>
      )}
    />
  );
}
