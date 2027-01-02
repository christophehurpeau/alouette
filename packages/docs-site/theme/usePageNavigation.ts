import { useLinkNavigate } from "@rspress/core/theme-original";
import type { LinkTextProps } from "alouette";
import { useCallback } from "react";

/** Opens a page in the app; one that fails to load is reported as unhandled. */
export function usePageNavigation(): (href: string) => void {
  const navigate = useLinkNavigate();
  return useCallback(
    (href) => {
      navigate(href).catch(reportError);
    },
    [navigate],
  );
}

type LinkPress = NonNullable<LinkTextProps["onPress"]>;

/** The `onPress` of a link to a page, left to the browser for another tab. */
export function useLinkPress(): (href: string) => LinkPress {
  const navigate = usePageNavigation();
  return (href) => (event) => {
    const { ctrlKey, metaKey, shiftKey } = event as unknown as MouseEvent;
    if (ctrlKey || metaKey || shiftKey) return;
    event.preventDefault();
    navigate(href);
  };
}
