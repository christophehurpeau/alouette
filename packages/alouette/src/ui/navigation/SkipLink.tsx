import type { ReactNode } from "react";
import type { ButtonProps } from "../actions/Button";

export interface SkipLinkProps extends Pick<ButtonProps, "forceStyle"> {
  /**
   * The id of the element to move to, as a hash. Defaults to `#main`, the
   * `main` landmark of `AppLayout`, `AppShellMain` and `AppSidebarLayout`; an
   * app with a layout of its own gives its main region that `id`.
   */
  href?: `#${string}`;
  label?: string;
}

/**
 * The first Tab stop of a web page, invisible until the keyboard reaches it,
 * that moves the focus past the header and the navigation, see
 * `SkipLink.web.tsx`. Native has no Tab order to bypass, its screen readers
 * move by landmarks and headings, so this renders nothing.
 */
export function SkipLink(_props: SkipLinkProps): ReactNode {
  return null;
}
