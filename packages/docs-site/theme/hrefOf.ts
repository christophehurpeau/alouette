import { normalizeHrefInRuntime, withBase } from "@rspress/core/runtime";

/** The URL of a page from its route (`/guides/theming`), for a real `<a>`. */
export function hrefOf(route: string): string {
  return withBase(normalizeHrefInRuntime(route));
}
