import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void): () => void {
  globalThis.addEventListener("hashchange", onChange);
  return () => {
    globalThis.removeEventListener("hashchange", onChange);
  };
}

/** The current page, as the `href` of its navigation item (`#/guides/theming`). */
export function useHashPath(): string {
  return useSyncExternalStore(
    subscribe,
    () => globalThis.location.hash || "#/",
  );
}

export function navigate(href: string): void {
  globalThis.location.hash = href.slice(1);
}
