import { useLinkNavigate } from "@rspress/core/theme-original";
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
