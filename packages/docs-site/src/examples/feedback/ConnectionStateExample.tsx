import { Box, Button, ConnectionState, Text, View } from "alouette";
import { type ReactNode, useState } from "react";

export function ConnectionStateExample(): ReactNode {
  const [connected, setConnected] = useState(false);

  return (
    <View className="items-start gap-m">
      <Box className="surface relative self-stretch">
        <ConnectionState state={connected ? "connected" : "disconnected"}>
          {connected ? "Connected" : "Disconnected"}
        </ConnectionState>
        <Text>Projects</Text>
      </Box>
      <Button
        text={connected ? "Disconnect" : "Connect"}
        onPress={() => {
          setConnected(!connected);
        }}
      />
    </View>
  );
}
