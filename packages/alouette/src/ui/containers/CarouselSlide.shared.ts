import type { ReactNode } from "react";
import { twMerge } from "../../core/twMerge";
import type { ViewProps } from "../primitives/View";
import { useCarouselSlideContext } from "./CarouselSlideContext";

export interface CarouselSlideProps {
  children: ReactNode;
  /**
   * The slide takes the whole width by default. A narrower one (`w-4/5
   * md:w-2/5`, `w-[280px]`) leaves the next slides in view.
   */
  className?: string;
  /** Names the slide, in place of its position ("2 of 5"). */
  "aria-label"?: string;
}

export interface CarouselSlideFrameProps extends Pick<
  ViewProps,
  "aria-label" | "className" | "role"
> {
  /** Untyped by react-native; web only in effect. */
  "aria-roledescription": string;
}

export function useCarouselSlideFrameProps({
  className,
  "aria-label": ariaLabel,
}: Omit<CarouselSlideProps, "children">): CarouselSlideFrameProps {
  const { label, roleDescription } = useCarouselSlideContext();
  return {
    role: "group",
    "aria-label": ariaLabel ?? label,
    "aria-roledescription": roleDescription,
    className: twMerge("w-full shrink-0 web:snap-start", className),
  };
}
