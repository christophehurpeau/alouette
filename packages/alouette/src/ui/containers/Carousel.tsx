import { CaretLeftRegularIcon } from "alouette-icons/phosphor-icons/CaretLeft";
import { CaretRightRegularIcon } from "alouette-icons/phosphor-icons/CaretRight";
import { Children, type ReactNode, isValidElement } from "react";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { useAccentOrInheritedOrBrand } from "../../core/ThemeContext";
import { tv } from "../../core/tv";
import { useControllableValue } from "../../core/useControllableValue";
import { IconButton } from "../actions/IconButton";
import { ScrollView } from "../primitives/ScrollView";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { AccentScope } from "./AccentScope";
import { CarouselSlideContextProvider } from "./CarouselSlideContext";
import { useCarouselScroll } from "./useCarouselScroll";

// Past it, a row of dots is counted by nobody and outgrows a narrow carousel.
const maxDotCount = 8;

const carouselVariants = tv({
  slots: {
    root: "w-full gap-xs",
    // The margin gives back the content's padding, the room a shadow and a
    // focus ring need inside a container that clips them (`slidesBleedPx`).
    scroller:
      "-m-xs shrink-0 grow-0 web:snap-x web:snap-mandatory web:scroll-px-xs web:gap-m web:p-xs",
    // On web the slides are laid out by the scroll container itself, which
    // makes a slide's percentage width one of the viewport.
    content: "native:gap-m native:p-xs web:contents",
    controls: "flex-row items-center justify-between",
    dots: "flex-row gap-xs",
    dot: "size-[8px] rounded-full transition-[transform,background-color] duration-fast ease-standard",
    position: "",
    buttons: "flex-row",
  },
  variants: {
    withDots: {
      true: { position: "sr-only" },
      false: { position: "text-sm text-muted" },
    },
    shown: {
      true: { dot: "scale-100 bg-interactive-pressable" },
      false: { dot: "scale-75 bg-border-muted" },
    },
  },
});

export interface CarouselProps {
  /** Names the carousel. */
  "aria-label": string;
  /** `CarouselSlide`s, one per child: a fragment counts as one. */
  children: ReactNode;
  /** Controlled current slide, from 0. */
  index?: number;
  /** Initial slide for uncontrolled usage. */
  defaultIndex?: number;
  /**
   * The current slide is the one at the start of the view, and the last one
   * once the end is reached.
   */
  onIndexChange?: (index: number) => void;
  /** Accent of the controls, never of the slides. */
  accent?: AccentOrNeutral;
  previousLabel?: string;
  nextLabel?: string;
  /** Position of a slide, from 1. Defaults to "2 of 5". */
  positionLabel?: (position: number, count: number) => string;
  /** What a screen reader calls the component. */
  roleDescription?: string;
  /** What a screen reader calls a slide. */
  slideRoleDescription?: string;
  className?: string;
}

/**
 * A row of slides scrolled one at a time, by swiping or with the previous and
 * next buttons under it.
 */
export function Carousel({
  "aria-label": ariaLabel,
  children,
  index: controlledIndex,
  defaultIndex = 0,
  onIndexChange,
  accent,
  previousLabel = "Previous slide",
  nextLabel = "Next slide",
  positionLabel = (position, count) => `${position} of ${count}`,
  roleDescription = "carousel",
  slideRoleDescription = "slide",
  className,
}: CarouselProps): ReactNode {
  const resolvedAccent = useAccentOrInheritedOrBrand(accent);
  const [value = 0, setIndex] = useControllableValue<number>({
    value: controlledIndex,
    defaultValue: defaultIndex,
    onValueChange: onIndexChange,
  });
  const slides = Children.toArray(children).filter(isValidElement);
  const count = slides.length;
  // A carousel that shrank under the current slide is on its last one.
  const index = Math.max(0, Math.min(value, count - 1));
  const {
    scrollViewProps,
    onSlideLayout,
    viewportWidth,
    visibilities,
    previousIndex,
    nextIndex,
  } = useCarouselScroll({ count, index, onIndexChange: setIndex });
  const withDots = count <= maxDotCount;
  const styles = carouselVariants({ withDots });

  return (
    <View
      role="region"
      aria-label={ariaLabel}
      // Spread, not written as a prop: react-native's types have no
      // `aria-roledescription`, which react-native-web forwards.
      {...{ "aria-roledescription": roleDescription }}
      className={styles.root({ className })}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        // Some browsers make a scroll container a Tab stop: the buttons are
        // the keyboard's way through the slides, in all of them.
        tabIndex={-1}
        className={styles.scroller()}
        contentContainerClassName={styles.content()}
        {...scrollViewProps}
      >
        {slides.map((slide, slideIndex) => (
          <CarouselSlideContextProvider
            key={slide.key}
            value={{
              index: slideIndex,
              label: positionLabel(slideIndex + 1, count),
              roleDescription: slideRoleDescription,
              hidden: visibilities[slideIndex] === "hidden",
              viewportWidth,
              onSlideLayout,
            }}
          >
            {slide}
          </CarouselSlideContextProvider>
        ))}
      </ScrollView>
      {/* Nothing to page through when every slide fits. */}
      {previousIndex === undefined && nextIndex === undefined ? null : (
        <AccentScope accent={resolvedAccent}>
          <View className={styles.controls()}>
            {withDots ? (
              <View aria-hidden className={styles.dots()}>
                {slides.map((slide, slideIndex) => (
                  <View
                    key={slide.key}
                    className={styles.dot({
                      shown:
                        slideIndex === index ||
                        visibilities[slideIndex] === "shown",
                    })}
                  />
                ))}
              </View>
            ) : null}
            <Text aria-live="polite" className={styles.position()}>
              {positionLabel(index + 1, count)}
            </Text>
            <View className={styles.buttons()}>
              <IconButton
                variant="soft"
                icon={<CaretLeftRegularIcon />}
                aria-label={previousLabel}
                disabled={previousIndex === undefined}
                onPress={() => {
                  if (previousIndex !== undefined) setIndex(previousIndex);
                }}
              />
              <IconButton
                variant="soft"
                icon={<CaretRightRegularIcon />}
                aria-label={nextLabel}
                disabled={nextIndex === undefined}
                onPress={() => {
                  if (nextIndex !== undefined) setIndex(nextIndex);
                }}
              />
            </View>
          </View>
        </AccentScope>
      )}
    </View>
  );
}
