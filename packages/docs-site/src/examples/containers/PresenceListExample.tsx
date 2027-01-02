import {
  Button,
  InfoMessage,
  PresenceList,
  View,
  animationDurationsMs,
} from "alouette";
import { type ReactNode, useState } from "react";

export function PresenceListExample(): ReactNode {
  const [ids, setIds] = useState([1, 2]);
  const [nextId, setNextId] = useState(3);

  return (
    <View className="w-full">
      <PresenceList
        exitDurationMs={animationDurationsMs.collapse}
        enterClassName="animate-collapse-in"
        exitClassName="animate-collapse-out"
        className="overflow-hidden pb-xs"
      >
        {ids.map((id) => (
          <InfoMessage
            key={id}
            size="sm"
            variant="flat"
            dismissIconAriaLabel={`Dismiss message ${id}`}
            onDismiss={() => {
              setIds((current) => current.filter((other) => other !== id));
            }}
          >
            Message {id}
          </InfoMessage>
        ))}
      </PresenceList>
      <Button
        className="self-start"
        text="Add a message"
        onPress={() => {
          setIds([...ids, nextId]);
          setNextId(nextId + 1);
        }}
      />
    </View>
  );
}
