import { useMdUrl } from "@rspress/core/theme-original";
import { ActionButton, View } from "alouette";
import { CopyRegularIcon } from "alouette-icons/phosphor-icons/Copy";
import type { ReactNode } from "react";

/** The markdown of the page, for a prompt. */
export function PageActions(): ReactNode {
  const { pathname } = useMdUrl();

  async function copyPage(): Promise<void> {
    const response = await fetch(pathname);
    if (!response.ok) throw new Error(`${response.status} on ${pathname}`);
    await window.navigator.clipboard.writeText(await response.text());
  }

  return (
    <View className="flex-row">
      <ActionButton
        accent="neutral"
        size="sm"
        icon={<CopyRegularIcon />}
        text="Copy for an AI agent"
        expectedDurationMs={100}
        errorToMessage={() => "The page could not be copied."}
        onPress={copyPage}
      />
    </View>
  );
}
