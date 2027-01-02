import { Button, DecisionBar, InputText, View } from "alouette";
import { type ReactNode, useState } from "react";

export function DecisionBarExample(): ReactNode {
  const [savedName, setSavedName] = useState("Website");
  const [name, setName] = useState(savedName);
  return (
    <View className="gap-m self-stretch">
      <InputText
        aria-label="Project name"
        value={name}
        onChangeText={setName}
      />
      <DecisionBar
        primary={
          <Button
            text="Save"
            onPress={() => {
              setSavedName(name);
            }}
          />
        }
        onDismiss={() => {
          setName(savedName);
        }}
      />
    </View>
  );
}
