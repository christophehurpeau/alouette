import { ScrollView, Text, View } from "alouette";
import type { ReactNode } from "react";

interface WeekProps {
  number: number;
}

function Week({ number }: WeekProps): ReactNode {
  return (
    <View className="surface-flat surface-sm w-[160px]">
      <Text>{`Week ${number}`}</Text>
    </View>
  );
}

export function ScrollViewExample(): ReactNode {
  return (
    <ScrollView
      horizontal
      className="self-stretch"
      contentContainerClassName="gap-sm"
    >
      <Week number={1} />
      <Week number={2} />
      <Week number={3} />
      <Week number={4} />
      <Week number={5} />
      <Week number={6} />
    </ScrollView>
  );
}
