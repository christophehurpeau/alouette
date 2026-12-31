import { ArrowLeftRegularIcon } from "alouette-icons/phosphor-icons/ArrowLeft";
import type { ReactNode } from "react";
import {
  TooltipIconButton,
  type TooltipIconButtonProps,
} from "../actions/TooltipIconButton";

export interface PageHeaderBackProps {
  /** Where it leads ("Back to repositories"): its accessible name, and its tooltip on web. */
  label: string;
  /**
   * Parent screen. Renders a real `<a href>` on web (native ignores it); expo
   * Router's `<Link asChild>` injects it, so it does not have to be written
   * twice. Without it the control is a button.
   */
  href?: string;
  /**
   * This is what `<Link asChild>` injects. A handler that navigates on web must
   * call `event.preventDefault()`, as routers do, or the browser follows the
   * href too.
   */
  onPress?: TooltipIconButtonProps["onPress"];
}

/** The way back to the parent screen, in the `back` slot of a `PageHeader`. */
export function PageHeaderBack({
  label,
  href,
  onPress,
}: PageHeaderBackProps): ReactNode {
  return (
    <TooltipIconButton
      icon={<ArrowLeftRegularIcon />}
      accent="neutral"
      variant="soft"
      aria-label={label}
      href={href}
      // Without a ground at rest, the arrow is what lines up with the title and
      // the content: the button's own padding bleeds into the page's gutter.
      className="-ml-[10px]"
      onPress={onPress}
    />
  );
}
