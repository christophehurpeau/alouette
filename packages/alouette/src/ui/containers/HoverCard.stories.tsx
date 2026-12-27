import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import type { GestureResponderEvent } from "react-native";
import { Button } from "../actions/Button";
import { LinkText, type LinkTextProps } from "../actions/LinkText";
import { Avatar } from "../data/Avatar";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { HoverCard, type HoverCardProps } from "./HoverCard";
import { hoverCardDelaysMs } from "./hoverCardDelaysMs";

type ThisStory = StoryObj<typeof HoverCard>;

export default {
  title: "alouette/Containers/HoverCard",
  component: HoverCard,
  parameters: {
    componentSubtitle:
      "Previews what a link or a name leads to, in a card beside it on hover and keyboard focus on web",
    docs: {
      description: {
        component: `\`render\` returns the trigger, an interactive element with a press of its own, and spreads the trigger props onto it, last or merged with \`mergeTooltipTriggerProps(ownProps, triggerProps)\`. In a sentence, a \`LinkText\` trigger needs its \`href\`.

The card is a supplement: everything in it is also reached by following the trigger. A plain text hint is a \`Tooltip\`, content opened on press a \`Popover\`, a list of actions a \`Menu\`.

It opens once the pointer has rested on the trigger, or the keyboard focus has stayed on it, for \`openDelayMs\`, and stays open while the pointer or the keyboard focus is on either. Pressing the trigger or \`Escape\` closes it, and so does another card opening.

While it is open, \`Tab\` goes from the trigger into the card, then on to what follows the trigger. Nothing is announced on the trigger itself.

There is no hover on touch nor on native: the trigger is there alone, and a tap follows it.

### Usage
~~~tsx
<HoverCard
  content={<PersonCard person={person} />}
  render={(triggerProps) => (
    <LinkText {...triggerProps} href={\`/people/\${person.id}\`} text={person.name} />
  )}
/>
~~~`,
      },
    },
  },
  argTypes: {
    side: {
      control: "inline-radio",
      options: ["top", "bottom", "left", "right"],
    },
    openDelayMs: { control: "number" },
    closeDelayMs: { control: "number" },
  },
} satisfies Meta<typeof HoverCard>;

interface PersonCardProps {
  name: string;
  jobTitle: string;
  children?: ReactNode;
}

function PersonCard({ name, jobTitle, children }: PersonCardProps): ReactNode {
  return (
    <View className="gap-sm">
      <View className="flex-row items-center gap-sm">
        <Avatar size="lg" name={name} />
        <View className="shrink">
          <Text className="font-body-bold text-base">{name}</Text>
          <Text className="text-sm text-muted">{jobTitle}</Text>
        </View>
      </View>
      {children}
    </View>
  );
}

const follow = fn();

function FollowablePersonCard({ name, jobTitle }: PersonCardProps): ReactNode {
  return (
    <PersonCard name={name} jobTitle={jobTitle}>
      <Text className="text-sm">
        Works on the inputs and their keyboard support.
      </Text>
      <View className="flex-row items-center justify-between gap-m">
        <LinkText
          size="sm"
          href="#pull-requests"
          text="12 pull requests"
          className="self-center"
        />
        <Button size="sm" text="Follow" onPress={follow} />
      </View>
    </PersonCard>
  );
}

interface PersonLinkProps
  extends
    Pick<HoverCardProps, "content" | "side">,
    Pick<LinkTextProps, "onPress" | "size"> {
  name: string;
}

function PersonLink({
  name,
  content,
  side,
  onPress,
  size,
}: PersonLinkProps): ReactNode {
  return (
    <HoverCard
      content={content}
      side={side}
      render={(triggerProps) => (
        <LinkText
          {...triggerProps}
          size={size}
          href="#person"
          text={name}
          onPress={onPress}
        />
      )}
    />
  );
}

function Mention(): ReactNode {
  return (
    <Paragraph className="text-base">
      The review was requested from{" "}
      <PersonLink
        name="Ada Martin"
        content={
          <PersonCard name="Ada Martin" jobTitle="Maintainer of alouette">
            <Text className="text-sm">
              Works on the inputs and their keyboard support.
            </Text>
          </PersonCard>
        }
      />{" "}
      two days ago.
    </Paragraph>
  );
}

function People(): ReactNode {
  return (
    <View className="gap-xs">
      <PersonLink
        name="Noor Haddad"
        content={
          <PersonCard name="Noor Haddad" jobTitle="Designer at octo-org" />
        }
      />
      <PersonLink
        name="Tom Berger"
        content={
          <PersonCard name="Tom Berger" jobTitle="Engineer at octo-org" />
        }
      />
      <PersonLink
        name="Iris Chen"
        content={
          <PersonCard name="Iris Chen" jobTitle="Engineer at alouette" />
        }
      />
    </View>
  );
}

export const HoverCardPreviewStory: ThisStory = {
  name: "HoverCard Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    content: <PersonCard name="Ada Martin" jobTitle="Maintainer of alouette" />,
  },
  render: (args) => (
    <HoverCard
      {...args}
      render={(triggerProps) => (
        <LinkText {...triggerProps} href="#person" text="Ada Martin" />
      )}
    />
  ),
};

const rest = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

/** The card holding `text`, at rest so that it can be measured. */
async function findCard(text: RegExp | string): Promise<HTMLElement> {
  const content = await screen.findByText(text, undefined, {
    timeout: hoverCardDelaysMs.open + 1000,
  });
  finishAnimations();
  return content.closest<HTMLElement>(".surface-popover")!;
}

async function expectClosed(text: string): Promise<void> {
  await waitFor(() => expect(screen.queryByText(text)).not.toBeInTheDocument());
}

async function expectInViewport(element: HTMLElement): Promise<void> {
  const rect = element.getBoundingClientRect();
  await expect(rect.top).toBeGreaterThanOrEqual(0);
  await expect(rect.left).toBeGreaterThanOrEqual(0);
  await expect(rect.right).toBeLessThanOrEqual(window.innerWidth);
  await expect(rect.bottom).toBeLessThanOrEqual(window.innerHeight);
}

/** Ends on the card of the mention open, in light mode. */
export const HoverCardVariantsStory: ThisStory = {
  name: "HoverCard Variants",
  render: () => (
    <Story>
      <Story.Section title="In a sentence">
        <Mention />
      </Story.Section>
      <Story.Section title="A list of names">
        <People />
      </Story.Section>
      <Story.Section title="With a link and a button">
        <PersonLink
          name="Lena Moreau"
          content={
            <FollowablePersonCard name="Lena Moreau" jobTitle="Maintainer" />
          }
        />
      </Story.Section>
      <Story.Section title="Long content">
        <PersonLink
          name="Alexandrina Montgomery-Featherstonehaugh"
          content={
            <PersonCard
              name="Alexandrina Montgomery-Featherstonehaugh"
              jobTitle="Principal engineer, accessibility and internationalization"
            >
              <Text className="text-sm">
                Reviews every change to the forms, the dialogs and the date
                pickers, and keeps the keyboard behavior the same across them.
              </Text>
            </PersonCard>
          }
        />
      </Story.Section>
      <Story.Section title="On a button">
        <HoverCard
          content={<PersonCard name="octo-org" jobTitle="24 members" />}
          render={(triggerProps) => (
            <Button {...triggerProps} accent="neutral" text="Open octo-org" />
          )}
        />
      </Story.Section>
      <Story.Section title="Without content">
        <PersonLink name="Deleted account" content={null} />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const [mention] = within(canvasElement).getAllByRole("link", {
      name: "Ada Martin",
    });
    await userEvent.hover(mention!);
    await expectInViewport(await findCard("Maintainer of alouette"));
  },
};

/** The card keeps the dark mode of its trigger, and wraps a long content. */
export const HoverCardDarkStory: ThisStory = {
  name: "HoverCard Dark",
  render: () => (
    <Story>
      <Story.Section title="Long content">
        <View className="h-[240px] justify-end">
          <PersonLink
            name="Alexandrina Montgomery-Featherstonehaugh"
            content={
              <FollowablePersonCard
                name="Alexandrina Montgomery-Featherstonehaugh"
                jobTitle="Principal engineer, accessibility and internationalization"
              />
            }
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const links = within(canvasElement).getAllByRole("link", {
      name: "Alexandrina Montgomery-Featherstonehaugh",
    });
    await userEvent.hover(links[1]!);
    const card = await findCard(/^Principal engineer/);
    await expect(card.closest('[data-theme="dark"]')).not.toBeNull();
    await expect(card.getBoundingClientRect().width).toBeCloseTo(320, 0);
  },
};

/** Every side in turn, ending on the right one. */
export const HoverCardSidesStory: ThisStory = {
  name: "HoverCard Sides",
  parameters: {
    layout: "fullscreen",
    viewport: {
      options: {
        desktop: {
          name: "Desktop (1000px)",
          styles: { width: "1000px", height: "700px" },
          type: "desktop",
        },
      },
    },
  },
  globals: { viewport: { value: "desktop", isRotated: false } },
  render: () => (
    <View className="h-screen items-center justify-center bg-screen">
      <View className="gap-m">
        {" "}
        <PersonLink
          side="top"
          name="Above"
          content={<PersonCard name="Ada Martin" jobTitle="On top" />}
        />
        <PersonLink
          side="left"
          name="Left"
          content={<PersonCard name="Noor Haddad" jobTitle="On the left" />}
        />
        <PersonLink
          side="bottom"
          name="Below"
          content={<PersonCard name="Tom Berger" jobTitle="At the bottom" />}
        />
        <PersonLink
          side="right"
          name="Right"
          content={<PersonCard name="Iris Chen" jobTitle="On the right" />}
        />
      </View>
    </View>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // One session, so that moving to an element leaves the previous one.
    const user = userEvent.setup();
    const openRects = async (
      name: string,
      role: string,
    ): Promise<{ card: DOMRect; trigger: DOMRect }> => {
      const trigger = canvas.getByRole("link", { name });
      await user.hover(trigger);
      const card = await findCard(role);
      await expectInViewport(card);
      return {
        card: card.getBoundingClientRect(),
        trigger: trigger.getBoundingClientRect(),
      };
    };

    const above = await openRects("Above", "On top");
    await expect(above.card.bottom).toBeLessThan(above.trigger.top);
    const left = await openRects("Left", "On the left");
    await expect(left.card.right).toBeLessThan(left.trigger.left);
    const below = await openRects("Below", "At the bottom");
    await expect(below.card.top).toBeGreaterThan(below.trigger.bottom);
    const right = await openRects("Right", "On the right");
    await expect(right.card.left).toBeGreaterThan(right.trigger.right);
  },
};

/** No room above in the top corner, nor beside in the bottom one. */
export const HoverCardEdgesStory: ThisStory = {
  name: "HoverCard Edges",
  parameters: { layout: "fullscreen" },
  render: () => (
    <View className="h-screen justify-between bg-screen p-md">
      <PersonLink
        name="Ada Martin"
        content={
          <FollowablePersonCard name="Ada Martin" jobTitle="Top left corner" />
        }
      />
      <View className="flex-row justify-end">
        <PersonLink
          name="Tom Berger"
          side="bottom"
          content={
            <FollowablePersonCard
              name="Tom Berger"
              jobTitle="Bottom right corner"
            />
          }
        />
      </View>
    </View>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // One session, so that moving to an element leaves the previous one.
    const user = userEvent.setup();
    const topLeft = canvas.getByRole("link", { name: "Ada Martin" });
    await user.hover(topLeft);
    const below = await findCard("Top left corner");
    await expect(below.getBoundingClientRect().top).toBeGreaterThan(
      topLeft.getBoundingClientRect().bottom,
    );
    await expectInViewport(below);

    const bottomRight = canvas.getByRole("link", { name: "Tom Berger" });
    await user.hover(bottomRight);
    const above = await findCard("Bottom right corner");
    await expect(above.getBoundingClientRect().bottom).toBeLessThan(
      bottomRight.getBoundingClientRect().top,
    );
    await expect(above.getBoundingClientRect().right).toBeCloseTo(
      bottomRight.getBoundingClientRect().right,
      0,
    );
    await expectInViewport(above);
  },
};

export const HoverCardPointerTests: ThisStory = {
  name: "HoverCard Pointer Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="A list of names">
        <People />
      </Story.Section>
      <Story.Section title="In a sentence">
        <Mention />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // One session, so that moving to an element leaves the previous one.
    const user = userEvent.setup();
    const noor = canvas.getByRole("link", { name: "Noor Haddad" });
    const tom = canvas.getByRole("link", { name: "Tom Berger" });
    const iris = canvas.getByRole("link", { name: "Iris Chen" });
    const noorRole = "Designer at octo-org";
    const tomRole = "Engineer at octo-org";
    const irisRole = "Engineer at alouette";

    await step("skimming the names opens nothing", async () => {
      await user.hover(noor);
      await user.hover(tom);
      await user.hover(iris);
      await user.unhover(iris);
      await rest(hoverCardDelaysMs.open + 100);
      for (const role of [noorRole, tomRole, irisRole]) {
        await expect(screen.queryByText(role)).not.toBeInTheDocument();
      }
    });

    await step("opens after the delay, not before", async () => {
      await user.hover(noor);
      await rest(hoverCardDelaysMs.open / 2);
      await expect(screen.queryByText(noorRole)).not.toBeInTheDocument();
      await findCard(noorRole);
      await expect(noor).not.toHaveAccessibleDescription();
    });

    await step("stays open while the pointer is on the card", async () => {
      await user.hover(await findCard(noorRole));
      await rest(hoverCardDelaysMs.close + 100);
      await expect(screen.getByText(noorRole)).toBeInTheDocument();
      await user.unhover(await findCard(noorRole));
      await expect(screen.getByText(noorRole)).toBeInTheDocument();
      await expectClosed(noorRole);
    });

    await step("one card at a time", async () => {
      tom.focus();
      await user.tab({ shift: true });
      await expect(noor).toHaveFocus();
      await findCard(noorRole);
      // The focus holds the first card open until the second one opens.
      await user.hover(iris);
      await findCard(irisRole);
      await expectClosed(noorRole);
      await expect(screen.getByText(irisRole)).toBeInTheDocument();
      await user.unhover(iris);
      await expectClosed(irisRole);
    });

    await step("a card in a sentence keeps its own typography", async () => {
      await user.hover(noor);
      const referenceCard = await findCard(noorRole);
      const referenceHeight = referenceCard.getBoundingClientRect().height;
      const referenceText = getComputedStyle(screen.getByText(noorRole));
      const { fontSize, lineHeight, fontWeight, display } = referenceText;
      await user.unhover(noor);
      await expectClosed(noorRole);

      await user.hover(canvas.getByRole("link", { name: "Ada Martin" }));
      const card = await findCard("Maintainer of alouette");
      const text = getComputedStyle(screen.getByText("Maintainer of alouette"));
      await expect(text.fontSize).toBe(fontSize);
      await expect(text.lineHeight).toBe(lineHeight);
      await expect(text.fontWeight).toBe(fontWeight);
      await expect(text.display).toBe(display);
      await expect(card.getBoundingClientRect().height).toBeGreaterThan(
        referenceHeight,
      );
    });
  },
};

const pressPerson = fn((event: GestureResponderEvent) => {
  event.preventDefault();
});

export const HoverCardKeyboardTests: ThisStory = {
  name: "HoverCard Keyboard Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Tab order">
        <PersonLink
          name="Lena Moreau"
          content={
            <FollowablePersonCard name="Lena Moreau" jobTitle="Maintainer" />
          }
          onPress={pressPerson}
        />
        <PersonLink
          name="Tom Berger"
          content={<PersonCard name="Tom Berger" jobTitle="Engineer" />}
          onPress={pressPerson}
        />
        <Button text="After" />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    // One session, so that moving to an element leaves the previous one.
    const user = userEvent.setup();
    const lena = canvas.getByRole("link", { name: "Lena Moreau" });
    const tom = canvas.getByRole("link", { name: "Tom Berger" });
    const after = canvas.getByRole("button", { name: "After" });

    await step("opens on focus, and Escape leaves the focus", async () => {
      await user.tab();
      await expect(lena).toHaveFocus();
      await expect(screen.queryByText("Maintainer")).not.toBeInTheDocument();
      await findCard("Maintainer");
      await user.keyboard("{Escape}");
      await expectClosed("Maintainer");
      await expect(lena).toHaveFocus();
      await rest(hoverCardDelaysMs.open + 100);
      await expect(screen.queryByText("Maintainer")).not.toBeInTheDocument();
    });

    await step("Tab goes through the card and on in the page", async () => {
      await user.tab();
      await user.tab({ shift: true });
      await findCard("Maintainer");
      await user.tab();
      const link = screen.getByRole("link", { name: "12 pull requests" });
      await expect(link).toHaveFocus();
      await user.tab({ shift: true });
      await expect(lena).toHaveFocus();
      await rest(hoverCardDelaysMs.close + 100);
      await user.tab();
      await user.tab();
      await expect(
        screen.getByRole("button", { name: "Follow" }),
      ).toHaveFocus();
      follow.mockClear();
      await user.keyboard("{Enter}");
      await expect(follow).toHaveBeenCalledTimes(1);
      await user.tab();
      await expect(tom).toHaveFocus();
      await expectClosed("Maintainer");
    });

    await step("a card with nothing to focus is not a stop", async () => {
      await findCard("Engineer");
      await user.tab();
      await expect(after).toHaveFocus();
      await expectClosed("Engineer");
    });

    await step("Escape in the card gives the focus back", async () => {
      await user.tab({ shift: true });
      await user.tab({ shift: true });
      await expect(lena).toHaveFocus();
      await findCard("Maintainer");
      await user.tab();
      await user.keyboard("{Escape}");
      await expectClosed("Maintainer");
      await expect(lena).toHaveFocus();
    });

    await step("the trigger keeps its press, which closes", async () => {
      pressPerson.mockClear();
      await user.tab();
      await user.tab({ shift: true });
      await findCard("Maintainer");
      await user.keyboard("{Enter}");
      await expect(pressPerson).toHaveBeenCalledTimes(1);
      await expectClosed("Maintainer");

      await user.hover(lena);
      await findCard("Maintainer");
      await user.click(lena);
      await expect(pressPerson).toHaveBeenCalledTimes(2);
      await expectClosed("Maintainer");
    });

    await step("a tap follows the trigger and opens nothing", async () => {
      await user.unhover(lena);
      await user.pointer([
        { keys: "[TouchA>]", target: tom },
        { keys: "[/TouchA]", target: tom },
      ]);
      await expect(pressPerson).toHaveBeenCalledTimes(3);
      await rest(hoverCardDelaysMs.open + 100);
      await expect(screen.queryByText("Engineer")).not.toBeInTheDocument();
    });
  },
};
