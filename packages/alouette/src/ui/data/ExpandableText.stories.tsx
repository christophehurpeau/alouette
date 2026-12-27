import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { Button } from "../actions/Button";
import { LinkText } from "../actions/LinkText";
import { Box } from "../containers/Box";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { Code } from "./Code";
import { ExpandableText, type ExpandableTextProps } from "./ExpandableText";

type ThisStory = StoryObj<typeof ExpandableText>;

function Review(props: Omit<ExpandableTextProps, "children">): ReactNode {
  return (
    <ExpandableText {...props}>
      The room looks over the harbor and stays quiet at night, even with the
      window open. Breakfast is served until eleven, with bread baked in the
      house and jam from the garden. The stairs are steep and there is no lift,
      so ask for the first floor if you travel with heavy luggage. The owner
      lent us two bicycles for the day and marked the best swimming spots on a
      map, including one we had to ourselves. We came for two nights and stayed
      for five, and we have already booked the same room for next summer.
    </ExpandableText>
  );
}

function ReleaseNote(props: Omit<ExpandableTextProps, "children">): ReactNode {
  return (
    <ExpandableText {...props}>
      <Text className="font-body-bold">Palettes are generated.</Text> Run{" "}
      <Code>pnpm build:css</Code> after each change of a color, and commit what
      it writes. The command reads the specs of every accent, computes their
      scale in both modes and fails on a pair of tokens whose contrast is too
      low. An app that ships its own palette calls <Code>writeTheme</Code> from
      its build script and imports the file it gets in place of the default one.
      The <LinkText size="sm" href="#theming-guide" text="theming guide" />{" "}
      lists every token and what it is for.
    </ExpandableText>
  );
}

function ControlledText(): ReactNode {
  const [expanded, setExpanded] = useState(false);
  return (
    <View className="gap-xs">
      <Button
        accent="neutral"
        className="self-start"
        text={expanded ? "Collapse from outside" : "Expand from outside"}
        onPress={() => {
          setExpanded((current) => !current);
        }}
      />
      <Review expanded={expanded} onExpandedChange={setExpanded} />
    </View>
  );
}

function ResizedText(): ReactNode {
  const [wide, setWide] = useState(true);
  return (
    <View className="gap-xs">
      <Button
        accent="neutral"
        className="self-start"
        text="Change the width"
        onPress={() => {
          setWide((current) => !current);
        }}
      />
      <View className={wide ? "w-[600px]" : "w-[160px]"}>
        <ExpandableText numberOfLines={2}>
          Quiet room, kind owner, and the best breakfast of the whole trip.
        </ExpandableText>
      </View>
    </View>
  );
}

function EditedText(): ReactNode {
  const [detailed, setDetailed] = useState(false);
  return (
    <View className="gap-xs">
      <Button
        accent="neutral"
        className="self-start"
        text="Change the text"
        onPress={() => {
          setDetailed((current) => !current);
        }}
      />
      <View className="w-[320px]">
        <ExpandableText numberOfLines={1}>
          {detailed
            ? "Quiet room, kind owner, and the best breakfast of the whole trip."
            : "Quiet room."}
        </ExpandableText>
      </View>
    </View>
  );
}

export default {
  title: "alouette/Data/ExpandableText",
  component: ExpandableText,
  parameters: {
    componentSubtitle:
      "Prose cut to a few lines, with a button showing the rest only when there is more to read",
  },
  argTypes: {
    children: { description: "The text, inline content only", control: false },
    className: { description: "Classes for the text", control: "text" },
    numberOfLines: {
      description: "How many lines show while collapsed",
      control: { type: "number", min: 1 },
      table: { defaultValue: { summary: "3" } },
    },
    expanded: { control: "boolean" },
    defaultExpanded: { control: "boolean" },
    showMoreLabel: {
      control: "text",
      table: { defaultValue: { summary: "Show more" } },
    },
    showLessLabel: {
      control: "text",
      table: { defaultValue: { summary: "Show less" } },
    },
  },
} satisfies Meta<typeof ExpandableText>;

export const ExpandableTextPreviewStory: ThisStory = {
  name: "ExpandableText Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { onExpandedChange: fn() },
  render: ({ children, ...args }) => (
    <View className="max-w-[480px]">
      <Review {...args} />
    </View>
  ),
};

export const ExpandableTextVariantsStory: ThisStory = {
  name: "ExpandableText Variants",
  render: () => (
    <Story>
      <Story.Section title="Collapsed">
        <View className="max-w-[480px]">
          <Review />
        </View>
      </Story.Section>
      <Story.Section title="Expanded">
        <View className="max-w-[480px]">
          <Review defaultExpanded />
        </View>
      </Story.Section>
      <Story.Section title="Text that fits">
        <Box className="surface max-w-[480px]">
          <ExpandableText>
            Quiet room, kind owner, and the best breakfast of the whole trip.
          </ExpandableText>
        </Box>
      </Story.Section>
      <Story.Section title="Number of lines: 1, 2 and 5">
        <View className="max-w-[480px] gap-m">
          <Review numberOfLines={1} />
          <Review numberOfLines={2} />
          <Review numberOfLines={5} />
        </View>
      </Story.Section>
      <Story.Section title="Small muted text">
        <View className="max-w-[480px]">
          <Review className="text-sm text-muted" />
        </View>
      </Story.Section>
      <Story.Section title="Rich inline content">
        <View className="max-w-[480px] gap-m">
          <ReleaseNote />
          <ReleaseNote defaultExpanded />
        </View>
      </Story.Section>
      <Story.Section title="Narrow, with long labels">
        <View className="w-[200px]">
          <Review
            showMoreLabel="Read the whole review of this stay"
            showLessLabel="Show only the start of this review"
          />
        </View>
      </Story.Section>
      <Story.Section title="A word longer than the line">
        <View className="w-[200px]">
          <ExpandableText numberOfLines={2}>
            packages/alouette/src/theme-generator/generateThemeVariables.test.ts
          </ExpandableText>
        </View>
      </Story.Section>
      <Story.Section title="In cards">
        <View className="max-w-[480px] gap-m">
          <Box className="surface gap-xxs">
            <Text className="font-body-bold">Ada Lovelace</Text>
            <Review />
          </Box>
          <Box accent="info" className="surface gap-xxs">
            <Text className="font-body-bold">Grace Hopper</Text>
            <Review defaultExpanded />
          </Box>
        </View>
      </Story.Section>
      <Story.Section title="Controlled">
        <View className="max-w-[480px]">
          <ControlledText />
        </View>
      </Story.Section>
    </Story>
  ),
};

export const ExpandableTextTestsStory: ThisStory = {
  name: "ExpandableText Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onExpandedChange: fn() },
  render: ({ onExpandedChange }) => (
    <Story noDarkMode>
      <Story.Section title="Collapsed">
        <View className="max-w-[480px]">
          <Review
            showMoreLabel="Read more"
            showLessLabel="Read less"
            onExpandedChange={onExpandedChange}
          />
        </View>
      </Story.Section>
      <Story.Section title="Expanded">
        <View className="max-w-[480px]">
          <Review defaultExpanded showMoreLabel="Unfold" showLessLabel="Fold" />
        </View>
      </Story.Section>
      <Story.Section title="Fits, expanded or not, with code on its last line">
        <View
          role="group"
          aria-label="Fitting texts"
          className="max-w-[480px] gap-m"
        >
          <ExpandableText numberOfLines={1}>
            Run <Code>pnpm build:css</Code>
          </ExpandableText>
          <ExpandableText defaultExpanded>Two short words.</ExpandableText>
        </View>
      </Story.Section>
      <Story.Section title="Resized">
        <View role="group" aria-label="Resized text">
          <ResizedText />
        </View>
      </Story.Section>
      <Story.Section title="Edited">
        <View role="group" aria-label="Edited text">
          <EditedText />
        </View>
      </Story.Section>
      <Story.Section title="Link past the cut">
        <View role="group" aria-label="Release note" className="max-w-[480px]">
          <ReleaseNote />
        </View>
      </Story.Section>
      <Story.Section title="Controlled">
        <View
          role="group"
          aria-label="Controlled text"
          className="max-w-[480px]"
        >
          <ControlledText />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const textOf = (toggle: HTMLElement): HTMLElement => {
      const text = canvasElement.ownerDocument.getElementById(
        toggle.getAttribute("aria-controls") ?? "",
      );
      if (text === null) throw new Error("aria-controls target is missing");
      return text;
    };
    const heightOf = (element: HTMLElement): number =>
      element.getBoundingClientRect().height;

    const toggle = canvas.getByRole("button", { name: "Read more" });
    const text = textOf(toggle);
    const collapsedHeight = heightOf(text);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(heightOf(toggle)).toBeGreaterThanOrEqual(44);
    // The cut hides nothing from assistive tech.
    await expect(text).toHaveTextContent(/same room for next summer\.$/);
    // The label starts where the text does.
    await expect(
      within(toggle).getByText("Read more").getBoundingClientRect().left,
    ).toBeCloseTo(text.getBoundingClientRect().left, 0);

    // The keyboard toggles it, and the focus stays on the same button.
    toggle.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onExpandedChange).toHaveBeenLastCalledWith(true);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(toggle).toHaveAccessibleName("Read less");
    await expect(toggle).toHaveFocus();
    await expect(heightOf(text)).toBeGreaterThan(collapsedHeight);
    await userEvent.keyboard(" ");
    await expect(args.onExpandedChange).toHaveBeenLastCalledWith(false);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveFocus();
    await expect(heightOf(text)).toBe(collapsedHeight);

    const expandedToggle = canvas.getByRole("button", { name: "Fold" });
    const expandedText = textOf(expandedToggle);
    await expect(expandedToggle).toHaveAttribute("aria-expanded", "true");
    await expect(heightOf(expandedText)).toBeGreaterThan(collapsedHeight);
    await userEvent.click(expandedToggle);
    await expect(expandedToggle).toHaveAccessibleName("Unfold");
    await expect(heightOf(expandedText)).toBe(collapsedHeight);

    // No control and no room kept for one.
    const fitting = canvas.getByRole("group", { name: "Fitting texts" });
    await expect(within(fitting).queryByRole("button")).toBeNull();
    const shortText = within(fitting).getByText("Two short words.");
    await expect(
      fitting.getBoundingClientRect().bottom -
        shortText.getBoundingClientRect().bottom,
    ).toBeLessThan(1);

    const resized = within(canvas.getByRole("group", { name: "Resized text" }));
    const changeWidth = resized.getByRole("button", {
      name: "Change the width",
    });
    await expect(resized.queryByRole("button", { name: "Show more" })).toBe(
      null,
    );
    await userEvent.click(changeWidth);
    await resized.findByRole("button", { name: "Show more" });
    await userEvent.click(changeWidth);
    await waitFor(async () => {
      await expect(resized.queryByRole("button", { name: "Show more" })).toBe(
        null,
      );
    });

    const edited = within(canvas.getByRole("group", { name: "Edited text" }));
    await expect(edited.queryByRole("button", { name: "Show more" })).toBe(
      null,
    );
    await userEvent.click(
      edited.getByRole("button", { name: "Change the text" }),
    );
    await expect(
      edited.getByRole("button", { name: "Show more" }),
    ).toBeVisible();

    // A link the cut hides shows the whole text once the keyboard reaches it.
    const note = within(canvas.getByRole("group", { name: "Release note" }));
    const link = note.getByRole("link", { name: "theming guide" });
    const noteToggle = note.getByRole("button", { name: "Show more" });
    link.focus();
    await expect(link).toHaveFocus();
    await expect(noteToggle).toHaveAttribute("aria-expanded", "true");
    await expect(noteToggle).toHaveAccessibleName("Show less");

    const controlled = within(
      canvas.getByRole("group", { name: "Controlled text" }),
    );
    const controlledToggle = controlled.getByRole("button", {
      name: "Show more",
    });
    await userEvent.click(
      controlled.getByRole("button", { name: "Expand from outside" }),
    );
    await expect(controlledToggle).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(controlledToggle);
    await expect(controlledToggle).toHaveAttribute("aria-expanded", "false");
    await expect(
      controlled.getByRole("button", { name: "Expand from outside" }),
    ).toBeVisible();
  },
};
