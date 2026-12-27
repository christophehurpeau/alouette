import { expect, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import type { TextProps as WebTextProps } from "react-native-web";
import { Box, type BoxProps } from "../containers/Box";
import { InputText } from "../inputs/InputText";
import { ListboxOption } from "../inputs/ListboxOption";
import { Story } from "../story-components/Story";
import { HighlightedText } from "./HighlightedText";
import { Paragraph } from "./Text";
import { View } from "./View";

type ThisStory = StoryObj<typeof HighlightedText>;

export default {
  title: "alouette/Primitives/HighlightedText",
  component: HighlightedText,
  parameters: {
    componentSubtitle: "A text with the parts matching a search marked",
  },
  argTypes: {
    text: { control: "text" },
    query: {
      description: "One phrase, or an array of terms marked each on its own",
      control: "text",
    },
    highlightClassName: {
      description: "Merged over the classes of the mark",
      control: "text",
    },
  },
} satisfies Meta<typeof HighlightedText>;

export const HighlightedTextPreviewStory: ThisStory = {
  name: "HighlightedText Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { text: "Alouette design system", query: "des" },
  render: (args) => <HighlightedText {...args} />,
};

interface ProjectsListboxProps {
  children: ReactNode;
}

function ProjectsListbox({ children }: ProjectsListboxProps): ReactNode {
  // react-native's Role has no "listbox", which react-native-web passes on.
  const webRole: WebTextProps["role"] = "listbox";
  return (
    <Box
      role={webRole as BoxProps["role"]}
      aria-label="Projects"
      className="surface-popover w-[320px]"
    >
      {children}
    </Box>
  );
}

interface OptionProps {
  label: string;
  selected?: boolean;
  highlighted?: boolean;
}

function Option({
  label,
  selected = false,
  highlighted = false,
}: OptionProps): ReactNode {
  return (
    <ListboxOption
      option={{ value: label, label }}
      selected={selected}
      highlighted={highlighted}
    >
      <HighlightedText
        text={label}
        query="de"
        numberOfLines={1}
        className="min-w-0 flex-1 text-base"
      />
    </ListboxOption>
  );
}

export const HighlightedTextVariantsStory: ThisStory = {
  name: "HighlightedText Variants",
  render: () => (
    <Story>
      <Story.Section title="Query">
        <HighlightedText text="Alouette design system" query="des" />
        <HighlightedText
          text="Alouette design system"
          query={["system", "alou"]}
        />
        <HighlightedText text="Un café crème, deux cafés" query="cafe" />
      </Story.Section>

      <Story.Section title="Nothing to mark">
        <HighlightedText text="No match in this text" query="octo-org" />
        <HighlightedText text="Empty query" query="" />
      </Story.Section>

      <Story.Section title="Sizes and inks">
        <HighlightedText
          text="Alouette design system"
          query="design"
          className="text-xs text-muted"
        />
        <HighlightedText
          text="Alouette design system"
          query="design"
          className="text-xl"
        />
        <HighlightedText
          accent="brand"
          text="Alouette design system"
          query="design"
          className="text-accent"
        />
      </Story.Section>

      <Story.Section title="Other families">
        <HighlightedText
          text="Alouette design system"
          query="design"
          className="font-heading text-xl"
          highlightClassName="font-heading-extrabold"
        />
        <HighlightedText
          text="packages/alouette/src/index.ts"
          query="alouette"
          className="font-mono text-sm"
          highlightClassName="font-mono-bold"
        />
      </Story.Section>

      <Story.Section title="Long text">
        <View className="w-[320px] gap-m">
          <HighlightedText
            text="A design system shared by the web and native apps of Alouette"
            query="design"
            numberOfLines={1}
          />
          <HighlightedText
            text="A design system shared by the web and native apps of Alouette, from its tokens to its screens, with one set of components"
            query={["design", "native", "tokens"]}
            numberOfLines={2}
          />
          <HighlightedText
            text="A match running over the end of a line wraps with the text around it"
            query="end of a line wraps with the text"
          />
        </View>
      </Story.Section>

      <Story.Section title="In a paragraph">
        <Paragraph className="text-muted">
          Last edited by octo-org:{" "}
          <HighlightedText
            text="the design tokens moved to the theme generator."
            query="design tokens"
          />{" "}
          Two comments follow.
        </Paragraph>
      </Story.Section>

      <Story.Section title="Grounds">
        <View className="flex-row flex-wrap gap-m">
          <Box className="surface">
            <HighlightedText text="On the surface ground" query="surface" />
          </Box>
          <Box className="surface bg-highlight">
            <HighlightedText text="On the highlight ground" query="highlight" />
          </Box>
          <Box className="lowered surface-md">
            <HighlightedText text="On the lowered ground" query="lowered" />
          </Box>
          <Box accent="brand" className="surface">
            <HighlightedText text="On the brand surface" query="brand" />
          </Box>
          <Box accent="warning" className="surface">
            <HighlightedText text="On the warning surface" query="warning" />
          </Box>
          <Box accent="brand" className="surface bg-enabled">
            <HighlightedText
              text="On the brand fill"
              query="brand"
              className="text-on-accent"
            />
          </Box>
          <Box className="surface bg-enabled">
            <HighlightedText
              text="On the neutral fill"
              query="neutral"
              className="text-on-accent"
            />
          </Box>
        </View>
      </Story.Section>

      <Story.Section title="Listbox options">
        <ProjectsListbox>
          <Option label="Design system" />
          <Option highlighted label="Code editor" />
          <Option selected label="Decision log" />
          <Option selected highlighted label="Order desk" />
        </ProjectsListbox>
      </Story.Section>
    </Story>
  ),
};

function SearchDemo(): ReactNode {
  const [query, setQuery] = useState("");
  return (
    <>
      <InputText aria-label="Search" value={query} onChangeText={setQuery} />
      <HighlightedText
        role="heading"
        aria-level={2}
        text="Alouette design system"
        query={query}
      />
    </>
  );
}

export const HighlightedTextTestsStory: ThisStory = {
  name: "HighlightedText Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Search">
        <SearchDemo />
      </Story.Section>
      <Story.Section title="In a paragraph">
        <Paragraph className="text-muted">
          Edited: <HighlightedText text="un café crème" query="cafe" />.
        </Paragraph>
      </Story.Section>
      <Story.Section title="Listbox option">
        <ProjectsListbox>
          <Option highlighted label="Code and design" />
        </ProjectsListbox>
      </Story.Section>
      <Story.Section title="Caller classes">
        <HighlightedText
          text="src/index.ts"
          query="index"
          className="font-mono"
          highlightClassName="font-mono-bold bg-transparent text-inherit"
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const marksIn = (element: HTMLElement): string[] =>
      within(element)
        .queryAllByRole("mark")
        .map((mark) => mark.textContent);

    // The name stays the whole sentence whatever is marked in it.
    const result = canvas.getByRole("heading", {
      name: "Alouette design system",
    });
    await expect(result.childElementCount).toBe(0);

    const search = canvas.getByLabelText("Search");
    await userEvent.type(search, "ES");
    await expect(marksIn(result)).toEqual(["es"]);
    await userEvent.clear(search);
    await userEvent.type(search, "e");
    await expect(marksIn(result)).toEqual(["e", "e", "e", "e"]);
    await expect(result).toHaveAccessibleName("Alouette design system");
    await userEvent.clear(search);
    await userEvent.type(search, "zz");
    await expect(result.childElementCount).toBe(0);
    await expect(result).toHaveTextContent("Alouette design system");

    const accented = canvas.getByText("café");
    await expect(accented.tagName).toBe("MARK");
    const paragraph = canvas.getByRole("paragraph");
    await expect(paragraph).toHaveTextContent("Edited: un café crème.");
    await expect(paragraph.querySelector("div")).toBeNull();

    const markStyle = getComputedStyle(accented);
    await expect(markStyle.backgroundColor).not.toBe("rgb(255, 255, 0)");
    await expect(markStyle.color).not.toBe(getComputedStyle(paragraph).color);
    await expect(markStyle.fontFamily).not.toBe(
      getComputedStyle(paragraph).fontFamily,
    );
    await expect(markStyle.fontSize).toBe(getComputedStyle(paragraph).fontSize);

    const option = canvas.getByRole("option", { name: "Code and design" });
    await expect(marksIn(option)).toEqual(["de", "de"]);

    const plain = canvas.getByText("index");
    const plainStyle = getComputedStyle(plain);
    await expect(plainStyle.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await expect(plainStyle.color).toBe(
      getComputedStyle(plain.parentElement!).color,
    );
  },
};
