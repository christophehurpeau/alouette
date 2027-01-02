import {
  ActionErrorMessage,
  IconButton,
  Text,
  View,
  useAction,
} from "alouette";
import { ArrowClockwiseRegularIcon } from "alouette-icons/phosphor-icons/ArrowClockwise";
import type { ReactNode } from "react";

function requestReview(): Promise<void> {
  return new Promise((_resolve, reject) => {
    setTimeout(() => {
      reject(new Error("The server did not answer."));
    }, 1000);
  });
}

export function ActionErrorMessageExample(): ReactNode {
  const request = useAction(requestReview, { expectedDurationMs: 1000 });
  return (
    <View className="self-stretch">
      <View className="flex-row items-center gap-xs">
        <Text className="flex-1">Alice</Text>
        <IconButton
          action={request}
          icon={<ArrowClockwiseRegularIcon />}
          aria-label="Request a review from Alice"
        />
      </View>
      <ActionErrorMessage
        action={request}
        variant="flat"
        errorToMessage={(error) =>
          error instanceof Error ? error.message : "The request failed."
        }
      />
    </View>
  );
}
