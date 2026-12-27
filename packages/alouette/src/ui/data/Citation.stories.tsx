import { expect, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box } from "../containers/Box";
import { Paragraph } from "../primitives/Text";
import { Story, accentsWithoutNeutral } from "../story-components/Story";
import { Citation } from "./Citation";

type ThisStory = StoryObj<typeof Citation>;

export default {
  title: "alouette/Data/Citation",
  component: Citation,
  parameters: {
    componentSubtitle:
      "Attribution for a quote or an excerpt — an em dash and the source, optionally linked",
  },
  argTypes: {
    accent: {
      description: "The accent of the linked source",
      control: "select",
      options: accentsWithoutNeutral,
    },
    size: {
      description: "The size of the attribution",
      control: "inline-radio",
      options: ["sm", "md"],
      table: { defaultValue: { summary: "md" } },
    },
    href: { description: "Links the source when set", control: "text" },
    children: { description: "The source being credited", control: "text" },
  },
} satisfies Meta<typeof Citation>;

export const CitationPreviewStory: ThisStory = {
  name: "Citation Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { children: "Ursula K. Le Guin" },
  render: (args) => <Citation {...args} />,
};

export const CitationVariantsStory: ThisStory = {
  name: "Citation Variants",
  render: () => (
    <Story>
      <Story.Section title="Sizes">
        <Citation size="sm">Ursula K. Le Guin, sm</Citation>
        <Citation size="md">Ursula K. Le Guin, md</Citation>
      </Story.Section>

      <Story.Section title="Linked source, by size">
        <Citation size="sm" href="https://example.com/the-dispossessed">
          The Dispossessed, sm
        </Citation>
        <Citation size="md" href="https://example.com/the-dispossessed">
          The Dispossessed, md
        </Citation>
      </Story.Section>

      <Story.Section title="Linked source">
        <Citation href="https://example.com/the-dispossessed">
          The Dispossessed
        </Citation>
        <Citation
          href="https://example.com/the-dispossessed"
          openLinkBehavior={{ native: "linking", web: "targetSelf" }}
        >
          Opens in the same tab
        </Citation>
      </Story.Section>

      <Story.Section title="Accents">
        {accentsWithoutNeutral.map((accent) => (
          <Citation
            key={accent}
            accent={accent}
            href="https://example.com/source"
          >
            {accent}
          </Citation>
        ))}
      </Story.Section>

      <Story.Section title="Under an excerpt">
        <Box className="surface">
          <Paragraph>
            Light is the left hand of darkness, and darkness the right hand of
            light.
          </Paragraph>
          <Citation href="https://example.com/the-left-hand-of-darkness">
            The Left Hand of Darkness
          </Citation>
        </Box>
      </Story.Section>
    </Story>
  ),
};

export const CitationTestsStory: ThisStory = {
  name: "Citation Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Plain">
        <Citation>Ursula K. Le Guin</Citation>
      </Story.Section>
      <Story.Section title="Linked">
        <Citation href="https://example.com/source">A Source</Citation>
      </Story.Section>
      <Story.Section title="Linked, small">
        <Citation size="sm" href="https://example.com/small">
          A Small Source
        </Citation>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByText("Ursula K. Le Guin")).toBeTruthy();
    // The em dash is part of the component, not of the source text.
    const dashes = canvas.getAllByText("—");
    await expect(dashes).toHaveLength(3);

    const link = canvas.getByRole("link", { name: "A Source" });
    await expect(link).toHaveAttribute("href", "https://example.com/source");

    // The link follows the citation's size: the dash and the source match.
    const smallDash = dashes[2];
    if (!smallDash) throw new Error("expected the small citation's dash");
    const smallSource = canvas.getByText("A Small Source");
    await expect(getComputedStyle(smallSource).fontSize).toBe(
      getComputedStyle(smallDash).fontSize,
    );
  },
};
