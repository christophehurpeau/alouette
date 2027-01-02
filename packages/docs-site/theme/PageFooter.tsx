import { usePrevNextPage } from "@rspress/core/theme-original";
import { InternalLinkButton, Separator, View } from "alouette";
import type { ReactNode } from "react";
import { hrefOf } from "./hrefOf.ts";
import { useLinkPress } from "./usePageNavigation.ts";

/** The pages before and after this one, in the order of the navigation. */
export function PageFooter(): ReactNode {
  const { prevPage, nextPage } = usePrevNextPage();
  const pressLink = useLinkPress();
  if (!prevPage && !nextPage) return null;

  return (
    <View
      role="navigation"
      aria-label="Previous and next pages"
      className="mt-l gap-m"
    >
      <Separator />
      <View className="flex-row flex-wrap justify-between gap-sm">
        {prevPage ? (
          <InternalLinkButton
            accent="neutral"
            text={`Previous: ${prevPage.text}`}
            href={hrefOf(prevPage.link)}
            onPress={pressLink(prevPage.link)}
          />
        ) : null}
        {nextPage ? (
          <InternalLinkButton
            accent="neutral"
            className="ml-auto"
            text={`Next: ${nextPage.text}`}
            href={hrefOf(nextPage.link)}
            onPress={pressLink(nextPage.link)}
          />
        ) : null}
      </View>
    </View>
  );
}
