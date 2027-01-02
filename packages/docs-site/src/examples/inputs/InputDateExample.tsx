import { InputDate, View } from "alouette";
import { type ReactNode, useState } from "react";

export function InputDateExample(): ReactNode {
  const [dueDate, setDueDate] = useState<string | null>("2026-12-24");
  return (
    <View className="w-full max-w-[320px]">
      <InputDate
        clearable
        aria-label="Due date"
        locale="en-GB"
        value={dueDate}
        onValueChange={setDueDate}
      />
    </View>
  );
}
