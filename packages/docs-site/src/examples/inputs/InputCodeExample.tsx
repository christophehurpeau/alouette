import { InputCode, Text, View } from "alouette";
import { type ReactNode, useState } from "react";

export function InputCodeExample(): ReactNode {
  const [sentCode, setSentCode] = useState("");
  return (
    <View className="gap-xs">
      <InputCode aria-label="Verification code" onComplete={setSentCode} />
      <Text className="text-sm text-muted">
        {sentCode === "" ? "Enter the 6 digits" : `Code sent: ${sentCode}`}
      </Text>
    </View>
  );
}
