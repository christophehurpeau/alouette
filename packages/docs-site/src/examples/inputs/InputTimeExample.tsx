import { InputTime, View } from "alouette";
import { type ReactNode, useState } from "react";

export function InputTimeExample(): ReactNode {
  const [startTime, setStartTime] = useState<string | null>("14:30");
  return (
    <View className="w-full max-w-[320px]">
      <InputTime
        aria-label="Start time"
        locale="en-GB"
        minuteStep={5}
        value={startTime}
        onValueChange={setStartTime}
      />
    </View>
  );
}
