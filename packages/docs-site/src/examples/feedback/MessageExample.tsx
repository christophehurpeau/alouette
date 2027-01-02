import {
  Button,
  ConfirmationMessage,
  ErrorMessage,
  InfoMessage,
  View,
  WarningMessage,
} from "alouette";
import type { ReactNode } from "react";

export function MessageExample(): ReactNode {
  return (
    <View className="gap-sm">
      <InfoMessage>A newer version is available.</InfoMessage>
      <ConfirmationMessage>Your changes were saved.</ConfirmationMessage>
      <WarningMessage>Your trial ends in 3 days.</WarningMessage>
      <ErrorMessage actions={<Button text="Retry" />}>
        The projects could not be loaded.
      </ErrorMessage>
    </View>
  );
}
