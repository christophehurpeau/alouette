import {
  Box,
  Button,
  IndeterminateLinearProgress,
  LinearProgress,
  Text,
  View,
} from "alouette";
import { type ReactNode, useState } from "react";

export function LinearProgressExample(): ReactNode {
  const [refreshing, setRefreshing] = useState(false);

  return (
    <View className="items-start gap-m">
      <Box className="surface relative self-stretch">
        <LinearProgress progress={60} aria-label="Uploading photo" />
        <Text>photo.jpg</Text>
      </Box>
      <Box className="surface relative self-stretch">
        <IndeterminateLinearProgress
          loading={refreshing}
          aria-label="Refreshing projects"
        />
        <Text>Projects</Text>
      </Box>
      <Button
        text={refreshing ? "Stop" : "Refresh"}
        onPress={() => {
          setRefreshing(!refreshing);
        }}
      />
    </View>
  );
}
