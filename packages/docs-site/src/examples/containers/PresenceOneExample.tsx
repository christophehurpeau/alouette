import {
  Box,
  Button,
  PresenceOne,
  Text,
  View,
  animationDurationsMs,
} from "alouette";
import { type ReactNode, useState } from "react";

export function PresenceOneExample(): ReactNode {
  const [step, setStep] = useState(1);

  return (
    <View className="items-start gap-m">
      <View className="h-[48px] w-[240px] overflow-hidden">
        <PresenceOne
          activeKey={step}
          exitDurationMs={animationDurationsMs.slide}
          enterClassName="animate-slide-in"
          exitClassName="animate-slide-out"
          className="absolute inset-0 justify-center"
        >
          <Box>
            <Text className="font-heading-bold text-xl">Step {step}</Text>
          </Box>
        </PresenceOne>
      </View>
      <Button
        text="Next step"
        onPress={() => {
          setStep(step + 1);
        }}
      />
    </View>
  );
}
