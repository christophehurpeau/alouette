import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LeafDuotoneIcon } from "alouette-icons/phosphor-icons/Leaf";
import { MountainsDuotoneIcon } from "alouette-icons/phosphor-icons/Mountains";
import { SunDuotoneIcon } from "alouette-icons/phosphor-icons/Sun";
import { WavesDuotoneIcon } from "alouette-icons/phosphor-icons/Waves";
import { type ReactNode, useState } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { Button } from "../actions/Button";
import { GradientBackground } from "../layout/GradientBackground";
import { Icon, type SVGIconElement } from "../primitives/Icon";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { Box } from "./Box";
import { Carousel, type CarouselProps } from "./Carousel";
import { CarouselSlide } from "./CarouselSlide";

type ThisStory = StoryObj<typeof Carousel>;

export default {
  title: "alouette/Containers/Carousel",
  component: Carousel,
  parameters: {
    componentSubtitle:
      "A row of slides to page through: swiped, scrolled, or moved with the previous and next buttons. The current slide follows the scroll position, and can be controlled.",
  },
  argTypes: {
    accent: {
      control: "select",
      options: [
        undefined,
        "neutral",
        "brand",
        "danger",
        "info",
        "success",
        "warning",
      ],
    },
  },
} satisfies Meta<typeof Carousel>;

interface PictureProps {
  accent: Accent;
  icon: SVGIconElement;
}

function Picture({ accent, icon }: PictureProps): ReactNode {
  return (
    <Box
      accent={accent}
      className="h-[240px] flex-center overflow-hidden rounded-sm"
    >
      <GradientBackground />
      <View>
        <Icon icon={icon} size={64} className="text-accent" />
      </View>
    </Box>
  );
}

function PictureSlides(): ReactNode[] {
  return [
    <CarouselSlide key="mountains" aria-label="Mountains, 1 of 4">
      <Picture accent="info" icon={<MountainsDuotoneIcon />} />
    </CarouselSlide>,
    <CarouselSlide key="forest" aria-label="Forest, 2 of 4">
      <Picture accent="success" icon={<LeafDuotoneIcon />} />
    </CarouselSlide>,
    <CarouselSlide key="desert" aria-label="Desert, 3 of 4">
      <Picture accent="warning" icon={<SunDuotoneIcon />} />
    </CarouselSlide>,
    <CarouselSlide key="sea" aria-label="Sea, 4 of 4">
      <Picture accent="brand" icon={<WavesDuotoneIcon />} />
    </CarouselSlide>,
  ];
}

interface PlanCardProps {
  name: string;
  children: string;
}

function PlanCard({ name, children }: PlanCardProps): ReactNode {
  return (
    <Box className="surface surface-sm grow justify-between gap-m">
      <View className="gap-xs">
        <Text className="font-heading-bold text-lg">{name}</Text>
        <Paragraph>{children}</Paragraph>
      </View>
      <View className="flex-row">
        <Button accent="neutral" text={`Choose ${name}`} />
      </View>
    </Box>
  );
}

type PlansCarouselProps = Omit<CarouselProps, "aria-label" | "children"> & {
  slideClassName?: string;
};

function PlansCarousel({
  slideClassName,
  ...props
}: PlansCarouselProps): ReactNode {
  return (
    <Carousel aria-label="Plans" {...props}>
      <CarouselSlide className={slideClassName}>
        <PlanCard name="Solo">One person, any number of projects.</PlanCard>
      </CarouselSlide>
      <CarouselSlide className={slideClassName}>
        <PlanCard name="Team">
          Up to twenty people, with shared projects, roles and a history of
          every change.
        </PlanCard>
      </CarouselSlide>
      <CarouselSlide className={slideClassName}>
        <PlanCard name="Studio">
          Several teams under one bill, each with its own projects.
        </PlanCard>
      </CarouselSlide>
      <CarouselSlide className={slideClassName}>
        <PlanCard name="Company">
          Single sign-on and an audit log, with help to move your projects.
        </PlanCard>
      </CarouselSlide>
      <CarouselSlide className={slideClassName}>
        <PlanCard name="School">Free for a class and its teachers.</PlanCard>
      </CarouselSlide>
    </Carousel>
  );
}

function StepSlide({ step }: { step: number }): ReactNode {
  return (
    <CarouselSlide>
      <Box className="surface items-center">
        <Text className="font-heading-bold text-xl">{`Step ${step}`}</Text>
      </Box>
    </CarouselSlide>
  );
}

interface StepsCarouselProps extends Omit<
  CarouselProps,
  "aria-label" | "children"
> {
  count: number;
}

function StepsCarousel({ count, ...props }: StepsCarouselProps): ReactNode {
  return (
    <Carousel aria-label="Steps" {...props}>
      {Array.from({ length: count }, (_, index) => (
        <StepSlide key={index} step={index + 1} />
      ))}
    </Carousel>
  );
}

export const PreviewCarouselStory: ThisStory = {
  name: "Carousel Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { "aria-label": "Landscapes" },
  render: (args) => <Carousel {...args}>{PictureSlides()}</Carousel>,
};

export const VariantsCarouselStory: ThisStory = {
  name: "Carousel Variants",
  render: () => (
    <Story>
      <Story.Section title="One slide at a time">
        <View className="w-full max-w-[560px]">
          <Carousel aria-label="Landscapes">{PictureSlides()}</Carousel>
        </View>
      </Story.Section>

      <Story.Section title="At the end">
        <View className="w-full max-w-[560px]">
          <Carousel aria-label="Landscapes" defaultIndex={3}>
            {PictureSlides()}
          </Carousel>
        </View>
      </Story.Section>

      <Story.Section title="Peeking cards">
        <View className="w-full max-w-[400px]">
          <PlansCarousel slideClassName="w-4/5" />
        </View>
      </Story.Section>

      <Story.Section title="Several in view">
        <View className="w-full max-w-[720px]">
          <PlansCarousel slideClassName="w-[240px]" />
        </View>
        <View className="w-full max-w-[720px]">
          <PlansCarousel slideClassName="w-[240px]" defaultIndex={4} />
        </View>
      </Story.Section>

      <Story.Section title="Every slide fits">
        <View className="w-full max-w-[720px]">
          <Carousel aria-label="Two steps">
            <CarouselSlide className="w-[240px]">
              <Picture accent="info" icon={<MountainsDuotoneIcon />} />
            </CarouselSlide>
            <CarouselSlide className="w-[240px]">
              <Picture accent="success" icon={<LeafDuotoneIcon />} />
            </CarouselSlide>
          </Carousel>
        </View>
      </Story.Section>

      <Story.Section title="Number of slides">
        <View className="w-full max-w-[400px] gap-l">
          <StepsCarousel count={1} />
          <StepsCarousel count={2} />
          <StepsCarousel count={8} defaultIndex={4} />
          <StepsCarousel count={12} defaultIndex={4} />
        </View>
      </Story.Section>

      <Story.Section title="Narrow">
        <View className="w-full max-w-[272px] gap-l">
          <PlansCarousel defaultIndex={1} />
          <StepsCarousel count={8} />
          <StepsCarousel
            count={24}
            defaultIndex={10}
            positionLabel={(position, count) =>
              `Showing recommended step ${position} out of ${count}`
            }
          />
        </View>
      </Story.Section>

      <Story.Section title="Accents">
        <View className="w-full max-w-[400px] gap-l">
          <StepsCarousel accent="neutral" count={4} />
          <StepsCarousel accent="success" count={4} />
        </View>
      </Story.Section>
    </Story>
  ),
};

const onPlansIndexChange = fn();
const onStepsIndexChange = fn();
const onLockedIndexChange = fn();
const onCardsIndexChange = fn();

function ControlledSteps(): ReactNode {
  const [index, setIndex] = useState(0);
  return (
    <View className="w-[400px] gap-m">
      <StepsCarousel
        count={5}
        index={index}
        onIndexChange={(nextIndex) => {
          onStepsIndexChange(nextIndex);
          setIndex(nextIndex);
        }}
      />
      <Button
        text="Skip to the end"
        onPress={() => {
          setIndex(4);
        }}
      />
    </View>
  );
}

// As a swipe does: react-native-web replaces the element's `scrollTo`.
function scrollSlides(slide: HTMLElement, scrollLeft: number): void {
  slide.parentElement!.parentElement!.scrollLeft = scrollLeft;
}

function offsetInCarousel(carousel: HTMLElement, slide: HTMLElement): number {
  return Math.round(
    slide.getBoundingClientRect().left - carousel.getBoundingClientRect().left,
  );
}

export const TestsCarouselStory: ThisStory = {
  name: "Carousel Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Uncontrolled">
        <View className="w-[400px] gap-m">
          <Button text="Before" />
          <PlansCarousel onIndexChange={onPlansIndexChange} />
        </View>
      </Story.Section>
      <Story.Section title="Several in view">
        <View className="w-[600px]">
          <Carousel aria-label="Cards" onIndexChange={onCardsIndexChange}>
            <CarouselSlide className="w-[240px]">
              <PlanCard name="Solo">One person.</PlanCard>
            </CarouselSlide>
            <CarouselSlide className="w-[240px]">
              <PlanCard name="Team">Up to twenty people.</PlanCard>
            </CarouselSlide>
            <CarouselSlide className="w-[240px]">
              <PlanCard name="Studio">Several teams.</PlanCard>
            </CarouselSlide>
            <CarouselSlide className="w-[240px]">
              <PlanCard name="Company">Every team.</PlanCard>
            </CarouselSlide>
          </Carousel>
        </View>
      </Story.Section>
      <Story.Section title="Controlled">
        <ControlledSteps />
      </Story.Section>
      <Story.Section title="Controlled, never moved">
        <View className="w-[400px]">
          <Carousel
            aria-label="Locked"
            index={0}
            onIndexChange={onLockedIndexChange}
          >
            <StepSlide step={1} />
            <StepSlide step={2} />
          </Carousel>
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const plans = canvas.getByRole("region", { name: "Plans" });
    const inPlans = within(plans);
    const slideOf = (name: string): HTMLElement =>
      inPlans.getByRole("group", { name, hidden: true });
    const previous = inPlans.getByRole("button", { name: "Previous slide" });
    const next = inPlans.getByRole("button", { name: "Next slide" });
    onPlansIndexChange.mockClear();
    onStepsIndexChange.mockClear();
    onLockedIndexChange.mockClear();
    onCardsIndexChange.mockClear();

    await step("announces a carousel of named slides", async () => {
      await expect(plans).toHaveAttribute("aria-roledescription", "carousel");
      const slides = inPlans.getAllByRole("group", { hidden: true });
      await expect(
        slides.map((slide) => slide.getAttribute("aria-label")),
      ).toEqual(["1 of 5", "2 of 5", "3 of 5", "4 of 5", "5 of 5"]);
      await expect(slides[0]).toHaveAttribute("aria-roledescription", "slide");
      await waitFor(() =>
        expect(slides.map((slide) => slide.inert)).toEqual([
          false,
          true,
          true,
          true,
          true,
        ]),
      );
    });

    await step("a slide fills the carousel, over 44px controls", async () => {
      await expect(slideOf("1 of 5").getBoundingClientRect().width).toBe(400);
      await expect(offsetInCarousel(plans, slideOf("1 of 5"))).toBe(0);
      for (const button of [previous, next]) {
        const { width, height } = button.getBoundingClientRect();
        await expect(width).toBe(44);
        await expect(height).toBe(44);
      }
      await expect(previous).toBeDisabled();
      await expect(next).toBeEnabled();
    });

    await step("the focus stays out of the slides out of view", async () => {
      canvas.getByRole("button", { name: "Before" }).focus();
      // Not the scroll container, a Tab stop of its own in some browsers.
      await userEvent.tab();
      const inView = inPlans.getByRole("button", { name: "Choose Solo" });
      await expect(inView).toHaveFocus();
      // user-event's Tab does not know `inert`, the browser's focus does.
      inPlans
        .getByRole("button", { name: "Choose Team", hidden: true })
        .focus();
      await expect(inView).toHaveFocus();
      next.focus();
    });

    await step("the next button moves by one slide", async () => {
      await userEvent.keyboard("{Enter}");
      await waitFor(() =>
        expect(offsetInCarousel(plans, slideOf("2 of 5"))).toBe(0),
      );
      await expect(onPlansIndexChange.mock.calls).toEqual([[1]]);
      await expect(inPlans.getByText("2 of 5")).toHaveAttribute(
        "aria-live",
        "polite",
      );
      await waitFor(() => expect(slideOf("1 of 5").inert).toBe(true));
      await expect(slideOf("2 of 5").inert).toBe(false);
      await expect(previous).toBeEnabled();
    });

    await step("the previous button moves back, up to the start", async () => {
      await userEvent.click(previous);
      await waitFor(() =>
        expect(offsetInCarousel(plans, slideOf("1 of 5"))).toBe(0),
      );
      await expect(previous).toBeDisabled();
      await expect(onPlansIndexChange).toHaveBeenLastCalledWith(0);
    });

    await step("scrolling moves the current slide", async () => {
      const slide = slideOf("5 of 5");
      scrollSlides(slide, 10_000);
      await waitFor(() =>
        expect(onPlansIndexChange).toHaveBeenLastCalledWith(4),
      );
      await expect(offsetInCarousel(plans, slide)).toBe(0);
      await expect(inPlans.getByText("5 of 5")).toBeVisible();
      await expect(next).toBeDisabled();
      await waitFor(() => expect(slide.inert).toBe(false));
    });

    await step("comes back from hidden on the same slide", async () => {
      plans.style.display = "none";
      await new Promise((resolve) => {
        setTimeout(resolve, 200);
      });
      plans.style.display = "";
      await waitFor(() =>
        expect(offsetInCarousel(plans, slideOf("5 of 5"))).toBe(0),
      );
      await expect(inPlans.getByText("5 of 5")).toBeInTheDocument();
      await expect(onPlansIndexChange).toHaveBeenLastCalledWith(4);
    });

    await step(
      "the end is the last slide, even with several in view",
      async () => {
        const cards = canvas.getByRole("region", { name: "Cards" });
        const inCards = within(cards);
        const nextCard = inCards.getByRole("button", { name: "Next slide" });
        const lastCard = inCards.getByRole("group", {
          name: "4 of 4",
          hidden: true,
        });
        await userEvent.click(nextCard);
        await waitFor(() =>
          expect(
            offsetInCarousel(
              cards,
              inCards.getByRole("group", { name: "2 of 4" }),
            ),
          ).toBe(0),
        );
        await userEvent.click(nextCard);
        await waitFor(() =>
          expect(offsetInCarousel(cards, lastCard)).toBe(360),
        );
        await expect(onCardsIndexChange.mock.calls).toEqual([[1], [3]]);
        await expect(nextCard).toBeDisabled();
      },
    );

    await step("a controlled index scrolls without reporting", async () => {
      const steps = canvas.getByRole("region", { name: "Steps" });
      const last = within(steps).getByRole("group", {
        name: "5 of 5",
        hidden: true,
      });
      await userEvent.click(
        canvas.getByRole("button", { name: "Skip to the end" }),
      );
      await waitFor(() => expect(offsetInCarousel(steps, last)).toBe(0), {
        timeout: 3000,
      });
      await waitFor(() => expect(last.inert).toBe(false));
      await expect(onStepsIndexChange).not.toHaveBeenCalled();

      scrollSlides(last, 0);
      await waitFor(() =>
        expect(onStepsIndexChange).toHaveBeenLastCalledWith(0),
      );
      await expect(within(steps).getByText("1 of 5")).toBeVisible();
    });

    await step(
      "a controlled index the app keeps takes its slide back",
      async () => {
        const locked = canvas.getByRole("region", { name: "Locked" });
        const first = within(locked).getByRole("group", { name: "1 of 2" });
        scrollSlides(first, 10_000);
        await waitFor(() =>
          expect(onLockedIndexChange.mock.calls).toEqual([[1]]),
        );
        await waitFor(() => expect(offsetInCarousel(locked, first)).toBe(0), {
          timeout: 3000,
        });
        await expect(within(locked).getByText("1 of 2")).toBeVisible();
      },
    );
  },
};
