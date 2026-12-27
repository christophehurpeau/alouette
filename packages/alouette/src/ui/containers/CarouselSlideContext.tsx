import { createContext, use } from "react";
import type { SlideFrame } from "./carouselGeometry";

export interface CarouselSlideContextValue {
  index: number;
  /** "2 of 5". */
  label: string;
  roleDescription: string;
  /** Out of view: out of the Tab order and of the accessibility tree too. */
  hidden: boolean;
  /** `undefined` until measured. */
  viewportWidth: number | undefined;
  /** To call whenever the slide is laid out, or takes another place. */
  onSlideLayout: (index: number, readFrame: () => SlideFrame) => void;
}

const CarouselSlideContext = createContext<
  CarouselSlideContextValue | undefined
>(undefined);

export const CarouselSlideContextProvider = CarouselSlideContext.Provider;

export function useCarouselSlideContext(): CarouselSlideContextValue {
  const context = use(CarouselSlideContext);
  if (!context) {
    throw new Error("CarouselSlide must be rendered inside Carousel.");
  }
  return context;
}
