import {
  ScrollMap,
  ScrollMapMark,
  ScrollView,
  Text,
  View,
  twMerge,
} from "alouette";
import type { ReactNode } from "react";

interface TestLinesProps {
  from: number;
  count: number;
  failed?: boolean;
}

function TestLines({ from, count, failed = false }: TestLinesProps): ReactNode {
  return Array.from({ length: count }, (_, index) => (
    <Text
      key={index}
      numberOfLines={1}
      accent={failed ? "danger" : undefined}
      className={twMerge(
        "font-mono text-xs text-muted",
        failed && "text-accent",
      )}
    >
      {`page-${from + index + 1}.test.ts ${failed ? "failed" : "passed"}`}
    </Text>
  ));
}

export function ScrollMapExample(): ReactNode {
  return (
    <View className="h-[240px] flex-row gap-xs self-stretch">
      <ScrollView className="shrink grow basis-0">
        <View id="test-results">
          <TestLines from={0} count={20} />
          <TestLines failed from={20} count={4} />
          <TestLines from={24} count={50} />
          <TestLines failed from={74} count={1} />
          <TestLines from={75} count={25} />
        </View>
      </ScrollView>
      <ScrollMap aria-label="Failed tests" contentId="test-results" total={100}>
        <ScrollMapMark start={20} size={4} accent="danger" />
        <ScrollMapMark start={74} accent="danger" />
      </ScrollMap>
    </View>
  );
}
