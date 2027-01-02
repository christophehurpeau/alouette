import {
  Button,
  HeldListItem,
  ListHoldScope,
  PressableListItem,
  Text,
  View,
  useHeldList,
} from "alouette";
import { type ReactNode, useState } from "react";

interface Message {
  id: number;
  subject: string;
}

interface MessageRowsProps {
  messages: Message[];
}

function MessageRows({ messages }: MessageRowsProps): ReactNode {
  const entries = useHeldList({
    items: messages,
    keyOf: (message) => String(message.id),
  });

  return entries.map((entry) => (
    <HeldListItem key={entry.key} entry={entry}>
      <PressableListItem>
        <Text>{entry.item.subject}</Text>
      </PressableListItem>
    </HeldListItem>
  ));
}

export function ListHoldExample(): ReactNode {
  const [messages, setMessages] = useState<Message[]>([
    { id: 2, subject: "Message 2" },
    { id: 1, subject: "Message 1" },
  ]);

  function receiveMessage(): void {
    setMessages((current) => {
      const id = current.length + 1;
      return [{ id, subject: `Message ${id}` }, ...current];
    });
  }

  return (
    <View className="gap-m">
      <Button
        className="self-start"
        text="Receive a message in 3 seconds"
        onPress={() => {
          setTimeout(receiveMessage, 3000);
        }}
      />
      <ListHoldScope className="gap-xs">
        <MessageRows messages={messages} />
      </ListHoldScope>
    </View>
  );
}
