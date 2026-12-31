import { type RefObject, useEffect } from "react";

const syncAriaDisabled = (root: ShadowRoot): void => {
  for (const row of root.querySelectorAll<HTMLElement>(
    "[data-disabled], [aria-disabled]",
  )) {
    if (row.dataset.disabled === "true") {
      row.setAttribute("aria-disabled", "true");
    } else {
      row.removeAttribute("aria-disabled");
    }
  }
};

/**
 * The library takes `data-*` attributes only for a row, and gives its element to
 * another one on scroll: `aria-disabled` follows `data-disabled` from here.
 */
export const useAriaDisabledRows = (
  frameRef: RefObject<HTMLElement | null>,
): void => {
  useEffect(() => {
    const root = frameRef.current?.firstElementChild?.shadowRoot;
    if (!root) return undefined;
    syncAriaDisabled(root);
    const observer = new MutationObserver(() => {
      syncAriaDisabled(root);
    });
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributeFilter: ["data-disabled"],
    });
    return () => {
      observer.disconnect();
    };
  }, [frameRef]);
};
