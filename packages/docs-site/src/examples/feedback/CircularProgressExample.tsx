import {
  Button,
  CircularProgress,
  IndeterminateCircularProgress,
  View,
} from "alouette";
import { type ReactNode, useState } from "react";

export function CircularProgressExample(): ReactNode {
  const [syncing, setSyncing] = useState(false);

  return (
    <View className="gap-m">
      <CircularProgress progress={60} aria-label="Uploading photo" />
      <View className="flex-row items-center gap-m">
        <Button
          text={syncing ? "Stop" : "Sync"}
          onPress={() => {
            setSyncing(!syncing);
          }}
        />
        <IndeterminateCircularProgress
          loading={syncing}
          expectedDurationMs={1000}
          size="sm"
          aria-label="Syncing"
        />
      </View>
    </View>
  );
}
