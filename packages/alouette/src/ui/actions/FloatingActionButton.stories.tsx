import { expect, fn, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { EnvelopeRegularIcon } from "alouette-icons/phosphor-icons/Envelope";
import { GearRegularIcon } from "alouette-icons/phosphor-icons/Gear";
import { MagnifyingGlassRegularIcon } from "alouette-icons/phosphor-icons/MagnifyingGlass";
import {
  PencilSimpleDuotoneIcon,
  PencilSimpleRegularIcon,
} from "alouette-icons/phosphor-icons/PencilSimple";
import {
  PlusDuotoneIcon,
  PlusRegularIcon,
} from "alouette-icons/phosphor-icons/Plus";
import type { ReactNode } from "react";
import { DensityScope } from "../containers/DensityScope";
import { ScreenScrollView } from "../layout/ScreenScrollView";
import { NavBar } from "../navigation/NavBar";
import { NavBarItem } from "../navigation/NavBarItem";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { StoryGrid, stateTitle } from "../story-components/StoryGrid";
import {
  FloatingActionButton,
  type FloatingActionButtonProps,
} from "./FloatingActionButton";
import { PressableListItem } from "./PressableListItem";

type ThisStory = StoryObj<typeof FloatingActionButton>;

export default {
  title: "alouette/Actions/FloatingActionButton",
  component: FloatingActionButton,
  parameters: {
    componentSubtitle:
      "The one primary action of a phone screen, floating over its scrolled content",
    docs: {
      description: {
        component: `### Features
- Icon-only with an \`aria-label\`, or extended with a \`text\` of one or two words
- \`placement\`: \`bottom-end\` (default) | \`bottom-center\`
- Clears the bottom and side safe-area insets, except those an ancestor \`SafeAreaScope\` declares consumed
- \`href\` makes it a link; \`activeIcon\` replaces \`icon\` while it is hovered, focused or pressed

### Rules
- One per screen, for the action the screen is about. Several actions go in a \`Menu\`
- On a wide screen, prefer a \`Button\` beside the page's title: \`className="md:hidden"\` leaves this one to the phones
- Render it after the scroll container, in a \`flex-1\` view holding both, and lay a bottom bar out below that view
- End the scrolled content with a \`<View className="h-control-floating" />\`, so the last row scrolls out from under the button

### Usage
~~~tsx
<View className="flex-1">
  <ScreenScrollView
    className="web:scroll-pb-control-floating"
    contentContainerClassName="p-m gap-xs"
  >
    {messages}
    <View className="h-control-floating" />
  </ScreenScrollView>
  <FloatingActionButton
    icon={<PencilSimpleRegularIcon />}
    aria-label="New message"
    onPress={compose}
  />
</View>
~~~`,
      },
    },
  },
} satisfies Meta<typeof FloatingActionButton>;

interface InboxScreenProps {
  /** Names the scroll container. */
  label: string;
  messageCount?: number;
  /** The floating button. */
  children: ReactNode;
}

function InboxScreen({
  label,
  messageCount = 12,
  children,
}: InboxScreenProps): ReactNode {
  return (
    <View className="h-[440px] w-[320px] max-w-full overflow-hidden rounded-sm border border-border-muted">
      <View className="flex-1">
        <ScreenScrollView
          aria-label={label}
          className="web:scroll-pb-control-floating"
          contentContainerClassName="p-m gap-xs"
        >
          {Array.from({ length: messageCount }, (_, index) => (
            <PressableListItem key={index} onPress={fn()}>
              <Text className="font-body-bold">{`Message ${index + 1}`}</Text>
            </PressableListItem>
          ))}
          <View className="h-control-floating" />
        </ScreenScrollView>
        {children}
      </View>
      <View className="border-t border-border-muted bg-highlight p-xs">
        <NavBar stretch aria-label={`${label} navigation`} value="/inbox">
          <NavBarItem
            href="/inbox"
            label="Inbox"
            icon={<EnvelopeRegularIcon />}
          />
          <NavBarItem
            href="/search"
            label="Search"
            icon={<MagnifyingGlassRegularIcon />}
          />
        </NavBar>
      </View>
    </View>
  );
}

interface ButtonFrameProps {
  children: ReactNode;
  className?: string;
}

/** The corner of a screen: the button has nothing to float over without one. */
function ButtonFrame({
  children,
  className = "h-[84px]",
}: ButtonFrameProps): ReactNode {
  return <View className={className}>{children}</View>;
}

interface StateButtonsProps {
  accent: FloatingActionButtonProps["accent"];
  forceStyle?: FloatingActionButtonProps["forceStyle"];
}

function StateButtons({ accent, forceStyle }: StateButtonsProps): ReactNode {
  return (
    <View className="flex-row flex-wrap">
      <ButtonFrame className="h-[84px] w-[84px]">
        <FloatingActionButton
          accent={accent}
          forceStyle={forceStyle}
          icon={<PlusRegularIcon />}
          activeIcon={<PlusDuotoneIcon />}
          aria-label="New project"
        />
      </ButtonFrame>
      <ButtonFrame className="h-[84px] w-[160px]">
        <FloatingActionButton
          accent={accent}
          forceStyle={forceStyle}
          icon={<PencilSimpleRegularIcon />}
          activeIcon={<PencilSimpleDuotoneIcon />}
          text="Write"
        />
      </ButtonFrame>
    </View>
  );
}

function scrollToEnd(scroller: HTMLElement): void {
  scroller.scrollTop = scroller.scrollHeight;
}

export const FloatingActionButtonPreviewStory: ThisStory = {
  name: "FloatingActionButton Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    "aria-label": "New message",
    placement: "bottom-end",
  },
  render: (args) => (
    <InboxScreen label="Inbox">
      <FloatingActionButton
        {...args}
        icon={<PencilSimpleRegularIcon />}
        activeIcon={<PencilSimpleDuotoneIcon />}
      />
    </InboxScreen>
  ),
};

export const FloatingActionButtonVariantsStory: ThisStory = {
  name: "FloatingActionButton Variants",
  render: () => (
    <Story>
      <Story.Section title="Over a scrolled list and its navigation">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="Icon-only">
            <InboxScreen label="Icon-only inbox">
              <FloatingActionButton
                icon={<PencilSimpleRegularIcon />}
                activeIcon={<PencilSimpleDuotoneIcon />}
                aria-label="New message"
              />
            </InboxScreen>
          </StoryGrid.Col>
          <StoryGrid.Col title="Extended">
            <InboxScreen label="Extended inbox">
              <FloatingActionButton
                icon={<PencilSimpleRegularIcon />}
                activeIcon={<PencilSimpleDuotoneIcon />}
                text="Write"
              />
            </InboxScreen>
          </StoryGrid.Col>
          <StoryGrid.Col title="Scrolled to the end">
            <InboxScreen label="Inbox at its end">
              <FloatingActionButton
                icon={<PencilSimpleRegularIcon />}
                activeIcon={<PencilSimpleDuotoneIcon />}
                aria-label="New message"
              />
            </InboxScreen>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Placement">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="bottom-end">
            <InboxScreen label="Inbox, bottom-end">
              <FloatingActionButton
                placement="bottom-end"
                icon={<PencilSimpleRegularIcon />}
                text="Write"
              />
            </InboxScreen>
          </StoryGrid.Col>
          <StoryGrid.Col title="bottom-center">
            <InboxScreen label="Inbox, bottom-center">
              <FloatingActionButton
                placement="bottom-center"
                icon={<PencilSimpleRegularIcon />}
                text="Write"
              />
            </InboxScreen>
          </StoryGrid.Col>
          <StoryGrid.Col title="bottom-center, icon-only">
            <InboxScreen label="Inbox, icon in the center">
              <FloatingActionButton
                placement="bottom-center"
                icon={<PencilSimpleRegularIcon />}
                aria-label="New message"
              />
            </InboxScreen>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Text longer than the screen">
        <ButtonFrame className="h-[84px] w-[320px] max-w-full">
          <FloatingActionButton
            icon={<GearRegularIcon />}
            text="Configure the deployment of this project"
          />
        </ButtonFrame>
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <InboxScreen label="Compact inbox">
            <FloatingActionButton
              icon={<PencilSimpleRegularIcon />}
              text="Write"
            />
          </InboxScreen>
        </DensityScope>
      </Story.Section>

      <Story.Section title="Accents and states">
        {neutralAndAccents.map((accent) => (
          <Story.SubSection key={accent} title={accent}>
            <StoryGrid.Row flexWrap>
              {([undefined, "hover", "focus", "press"] as const).map(
                (state) => (
                  <StoryGrid.Col key={state} title={stateTitle(state)}>
                    <StateButtons accent={accent} forceStyle={state} />
                  </StoryGrid.Col>
                ),
              )}
            </StoryGrid.Row>
          </Story.SubSection>
        ))}
      </Story.Section>
    </Story>
  ),
  play: ({ canvasElement }) => {
    for (const scroller of within(canvasElement).getAllByLabelText(
      "Inbox at its end",
    )) {
      scrollToEnd(scroller);
    }
  },
};

export const FloatingActionButtonTests: ThisStory = {
  name: "FloatingActionButton Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onPress: fn() },
  render: ({ onPress }) => (
    <Story noDarkMode>
      <Story.Section title="Icon-only">
        <InboxScreen label="Icon-only inbox">
          <FloatingActionButton
            icon={<PencilSimpleRegularIcon />}
            aria-label="New message"
            onPress={onPress}
          />
        </InboxScreen>
      </Story.Section>
      <Story.Section title="Centered link">
        <InboxScreen label="Centered inbox">
          <FloatingActionButton
            placement="bottom-center"
            icon={<PlusRegularIcon />}
            text="Add"
            href="#add"
          />
        </InboxScreen>
      </Story.Section>
      <Story.Section title="Long text">
        <ButtonFrame className="h-[84px] w-[240px]">
          <FloatingActionButton
            icon={<GearRegularIcon />}
            text="Configure the deployment of this project"
          />
        </ButtonFrame>
      </Story.Section>
      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <InboxScreen label="Compact inbox">
            <FloatingActionButton
              icon={<PencilSimpleRegularIcon />}
              aria-label="New compact message"
            />
          </InboxScreen>
        </DensityScope>
      </Story.Section>
      <Story.Section title="Hidden by a class">
        <ButtonFrame>
          <FloatingActionButton
            className="hidden"
            icon={<PlusRegularIcon />}
            text="Hidden"
          />
        </ButtonFrame>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement, step }) => {
    const canvas = within(canvasElement);
    const rectOf = (element: HTMLElement): DOMRect =>
      element.getBoundingClientRect();
    const lastMessageOf = (scroller: HTMLElement): HTMLElement =>
      within(scroller).getByRole("button", { name: "Message 12" });

    const scroller = canvas.getByLabelText("Icon-only inbox");
    const button = canvas.getByRole("button", { name: "New message" });

    await step("floats 16px off the bottom end of the screen", async () => {
      const { width, height, right, bottom } = rectOf(button);
      const isCompact = height < 52;
      await expect(width).toBe(isCompact ? 44 : 52);
      await expect(height).toBe(isCompact ? 44 : 52);
      await expect(rectOf(scroller).right - right).toBeCloseTo(16, 0);
      await expect(rectOf(scroller).bottom - bottom).toBeCloseTo(16, 0);
    });

    await step("clears the navigation bar below the screen", async () => {
      const navigation = canvas.getByRole("navigation", {
        name: "Icon-only inbox navigation",
      });
      await expect(rectOf(button).bottom).toBeLessThan(rectOf(navigation).top);
    });

    await step("leaves the last message visible at the end", async () => {
      scrollToEnd(scroller);
      await expect(rectOf(lastMessageOf(scroller)).bottom).toBeLessThan(
        rectOf(button).top,
      );

      const compactScroller = canvas.getByLabelText("Compact inbox");
      const compactButton = canvas.getByRole("button", {
        name: "New compact message",
      });
      scrollToEnd(compactScroller);
      await expect(rectOf(compactButton).height).toBe(44);
      await expect(rectOf(lastMessageOf(compactScroller)).bottom).toBeLessThan(
        rectOf(compactButton).top,
      );
    });

    await step("lets the presses beside it reach the content", async () => {
      scroller.scrollTop = 0;
      scroller.scrollIntoView({ block: "center" });
      const { top, height } = rectOf(button);
      const beside = document.elementFromPoint(
        rectOf(scroller).left + 40,
        top + height / 2,
      );
      await expect(scroller).toContainElement(beside as HTMLElement);
    });

    await step("comes after the content in the tab order", async () => {
      lastMessageOf(scroller).focus();
      await userEvent.tab();
      await expect(button).toHaveFocus();
      await expect(getComputedStyle(button).outlineWidth).toBe("2px");
      await expect(getComputedStyle(button).outlineOffset).toBe("2px");

      await userEvent.keyboard("{Enter}");
      await expect(args.onPress).toHaveBeenCalledTimes(1);
      await userEvent.click(button);
      await expect(args.onPress).toHaveBeenCalledTimes(2);
    });

    await step("centers, and links to its href", async () => {
      const link = canvas.getByRole("link", { name: "Add" });
      const { left, width } = rectOf(link);
      const screenRect = rectOf(canvas.getByLabelText("Centered inbox"));
      await expect(link).toHaveAttribute("href", "#add");
      await expect(left + width / 2).toBeCloseTo(
        screenRect.left + screenRect.width / 2,
        0,
      );
    });

    await step("cuts a long text on one line, inside the screen", async () => {
      const longButton = canvas.getByRole("button", {
        name: "Configure the deployment of this project",
      });
      await expect(rectOf(longButton).width).toBe(240 - 2 * 16);
      await expect(rectOf(longButton).height).toBe(rectOf(button).height);
    });

    await step("is hidden by a class", async () => {
      await expect(
        canvas.queryByRole("button", { name: "Hidden" }),
      ).not.toBeInTheDocument();
    });
  },
};
