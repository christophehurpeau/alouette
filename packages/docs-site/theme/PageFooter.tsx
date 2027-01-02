import { usePrevNextPage } from "@rspress/core/theme-original";
import { InternalLinkButton, Separator, View } from "alouette";
import type { ReactNode } from "react";
import { hrefOf } from "./hrefOf.ts";
import { usePageNavigation } from "./usePageNavigation.ts";

/** The pages before and after this one, in the order of the navigation. */
export function PageFooter(): ReactNode {
  const { prevPage, nextPage } = usePrevNextPage();
  const navigate = usePageNavigation();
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
            onPress={(event) => {
              event.preventDefault();
              navigate(prevPage.link);
            }}
          />
        ) : null}
        {nextPage ? (
          <InternalLinkButton
            accent="neutral"
            className="ml-auto"
            text={`Next: ${nextPage.text}`}
            href={hrefOf(nextPage.link)}
            onPress={(event) => {
              event.preventDefault();
              navigate(nextPage.link);
            }}
          />
        ) : null}
      </View>
    </View>
  );
}
