import { expect, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Box } from "../containers/Box";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { Kbd, type KbdPlatform } from "./Kbd";

type ThisStory = StoryObj<typeof Kbd>;

export default {
  title: "alouette/Data/Kbd",
  component: Kbd,
  parameters: {
    componentSubtitle:
      "A key of the keyboard, or a shortcut with one cap per key, sized by the text it sits in",
    docs: {
      description: {
        component: `~~~tsx
<Kbd>Esc</Kbd>
<Kbd keys={["Mod", "K"]} />
~~~

- \`children\` is the text of one key, shown as it is; \`keys\` is a shortcut, whose \`Mod\`, \`Control\`, \`Alt\`, \`Shift\`, \`Enter\` and arrows are drawn as the user's platform prints them
- \`Mod\` is Command on Apple platforms and Ctrl elsewhere; a prerendered page says Ctrl until it is hydrated
- A symbol is read by its name ("Command"), which \`keyLabels\` translates
- Display only: it binds no key`,
      },
    },
  },
  argTypes: {
    children: { description: "The text of one key", control: "text" },
    keys: {
      description: "The keys pressed together, one cap each",
      control: "object",
    },
    platform: {
      description:
        "The keyboard to draw the keys of. Defaults to the user's own",
      control: "inline-radio",
      options: ["apple", "other"],
    },
    keyLabels: {
      description: "Translated names of the keys",
      control: "object",
    },
  },
} satisfies Meta<typeof Kbd>;

export const KbdPreviewStory: ThisStory = {
  name: "Kbd Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { keys: ["Mod", "K"] },
  render: (args) => <Kbd {...args} />,
};

interface NamedKeysProps {
  platform: KbdPlatform;
}

function NamedKeys({ platform }: NamedKeysProps): ReactNode {
  return (
    <View className="flex-row flex-wrap gap-m">
      <Kbd keys={["Mod"]} platform={platform} />
      <Kbd keys={["Control"]} platform={platform} />
      <Kbd keys={["Alt"]} platform={platform} />
      <Kbd keys={["Shift"]} platform={platform} />
      <Kbd keys={["Enter"]} platform={platform} />
      <Kbd keys={["ArrowUp"]} platform={platform} />
      <Kbd keys={["ArrowDown"]} platform={platform} />
      <Kbd keys={["ArrowLeft"]} platform={platform} />
      <Kbd keys={["ArrowRight"]} platform={platform} />
    </View>
  );
}

interface ShortcutRowProps {
  label: string;
  children: ReactNode;
}

function ShortcutRow({ label, children }: ShortcutRowProps): ReactNode {
  return (
    <View className="flex-row items-center gap-m px-m min-h-control-md">
      <Text className="flex-1 text-base">{label}</Text>
      <Text className="text-base">{children}</Text>
    </View>
  );
}

export const KbdVariantsStory: ThisStory = {
  name: "Kbd Variants",
  render: () => (
    <Story>
      <Story.Section title="Single keys">
        <View className="flex-row flex-wrap gap-m">
          <Kbd>K</Kbd>
          <Kbd>I</Kbd>
          <Kbd>/</Kbd>
          <Kbd>Esc</Kbd>
          <Kbd>F12</Kbd>
          <Kbd>Print Screen</Kbd>
        </View>
      </Story.Section>

      <Story.Section title="Named keys on Apple platforms">
        <NamedKeys platform="apple" />
      </Story.Section>

      <Story.Section title="Named keys elsewhere">
        <NamedKeys platform="other" />
      </Story.Section>

      <Story.Section title="Shortcuts">
        <View className="flex-row flex-wrap gap-l">
          <Kbd keys={["Mod", "K"]} platform="apple" />
          <Kbd keys={["Mod", "K"]} platform="other" />
          <Kbd keys={["Mod", "Shift", "P"]} platform="apple" />
          <Kbd keys={["Mod", "Shift", "P"]} platform="other" />
        </View>
      </Story.Section>

      <Story.Section title="Translated names">
        <Kbd
          keys={["Mod", "Shift", "Enter"]}
          platform="other"
          keyLabels={{ Control: "Strg", Shift: "Umschalt", Enter: "Eingabe" }}
        />
      </Story.Section>

      <Story.Section title="Translated name of a symbol">
        <Kbd
          keys={["Mod", "K"]}
          platform="apple"
          keyLabels={{ Command: "Commande" }}
        />
      </Story.Section>

      <Story.Section title="Label longer than its frame">
        <Box className="w-[320px] gap-m">
          <Kbd>The key with the longest name of the whole keyboard</Kbd>
          <Paragraph className="text-base">
            Press <Kbd>The key with the longest name of the whole keyboard</Kbd>{" "}
            to close.
          </Paragraph>
        </Box>
      </Story.Section>

      <Story.Section title="Shortcut longer than its frame">
        <Box className="w-[320px]">
          <Paragraph className="text-base">
            Press{" "}
            <Kbd
              keys={["Mod", "Alt", "Shift", "Print Screen", "Page Down"]}
              platform="other"
              keyLabels={{ Control: "Steuerung", Shift: "Umschalttaste" }}
            />{" "}
            to capture.
          </Paragraph>
        </Box>
      </Story.Section>

      <Story.Section title="In a sentence">
        <Box className="w-[320px]">
          <Paragraph className="text-base">
            Press <Kbd keys={["Mod", "K"]} platform="apple" /> on a Mac or{" "}
            <Kbd keys={["Mod", "K"]} platform="other" /> elsewhere to search,
            the arrows <Kbd keys={["ArrowUp"]} /> <Kbd keys={["ArrowDown"]} />{" "}
            to move between the results and <Kbd>Esc</Kbd> to close.
          </Paragraph>
        </Box>
      </Story.Section>

      <Story.Section title="Inherited sizes">
        <Paragraph className="text-xs">
          text-xs <Kbd keys={["Mod", "K"]} platform="apple" />
        </Paragraph>
        <Paragraph className="text-sm">
          text-sm <Kbd keys={["Mod", "K"]} platform="apple" />
        </Paragraph>
        <Paragraph className="text-base">
          text-base <Kbd keys={["Mod", "K"]} platform="apple" />
        </Paragraph>
        <Text className="font-heading-extrabold text-xl">
          text-xl <Kbd keys={["Mod", "K"]} platform="apple" />
        </Text>
        <Text className="font-heading-extrabold text-4xl">
          text-4xl <Kbd keys={["Mod", "K"]} platform="apple" />
        </Text>
      </Story.Section>

      <Story.Section title="At the end of a row">
        <Box className="surface-popover w-[320px]">
          <ShortcutRow label="Duplicate">
            <Kbd className="text-muted" keys={["Mod", "D"]} platform="other" />
          </ShortcutRow>
          <ShortcutRow label="Move to the next section of the document">
            <Kbd
              className="text-muted"
              keys={["Alt", "Shift", "ArrowDown"]}
              platform="other"
            />
          </ShortcutRow>
          <ShortcutRow label="Close">
            <Kbd className="text-muted">Esc</Kbd>
          </ShortcutRow>
        </Box>
      </Story.Section>

      <Story.Section title="On a surface">
        <View className="flex-row flex-wrap gap-m">
          {neutralAndAccents.map((accent) => (
            <Box key={accent} accent={accent} className="surface surface-sm">
              <Text className="text-base">
                {accent} <Kbd keys={["Mod", "K"]} platform="other" />
              </Text>
            </Box>
          ))}
        </View>
      </Story.Section>

      <Story.Section title="Muted">
        <Text className="text-base text-muted">
          Search <Kbd className="text-muted">/</Kbd>
        </Text>
      </Story.Section>
    </Story>
  ),
};

function heightOf(element: HTMLElement): number {
  return element.getBoundingClientRect().height;
}

interface LinePairProps {
  size: string;
  className: string;
}

function LinePair({ size, className }: LinePairProps): ReactNode {
  return (
    <>
      <Text aria-label={`${size} plain`} role="group" className={className}>
        Search
      </Text>
      <Text aria-label={`${size} with keys`} role="group" className={className}>
        Search <Kbd keys={["Mod", "Shift", "K"]} platform="apple" />{" "}
        <Kbd>Esc</Kbd>
      </Text>
    </>
  );
}

export const KbdTestsStory: ThisStory = {
  name: "Kbd Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Semantics">
        <Paragraph>
          Press <Kbd>Esc</Kbd> to close.
        </Paragraph>
        <Text role="group" aria-label="Apple shortcut">
          <Kbd keys={["Mod", "K"]} platform="apple" />
        </Text>
        <Text role="group" aria-label="Other shortcut">
          <Kbd keys={["Mod", "K"]} platform="other" />
        </Text>
        <Text role="group" aria-label="Own shortcut">
          <Kbd keys={["Mod", "K"]} />
        </Text>
        <Text role="group" aria-label="Translated shortcut">
          <Kbd
            keys={["Mod", "K"]}
            platform="apple"
            keyLabels={{ Command: "Commande" }}
          />
        </Text>
      </Story.Section>
      <Story.Section title="Line height">
        <LinePair size="xs" className="text-xs" />
        <LinePair size="sm" className="text-sm" />
        <LinePair size="base" className="text-base" />
        <LinePair size="xl" className="text-xl" />
        <LinePair size="4xl" className="font-heading-extrabold text-4xl" />
      </Story.Section>
      <Story.Section title="Narrow line">
        <Text
          role="group"
          aria-label="Narrow line"
          className="w-[120px] text-base"
        >
          Open search <Kbd keys={["Mod", "Shift", "K"]} platform="other" />
        </Text>
        <Text
          role="group"
          aria-label="Long label"
          className="w-[120px] text-base"
        >
          <Kbd>Print Screen or System Request</Kbd>
        </Text>
        <Text
          role="group"
          aria-label="Long shortcut"
          className="w-[120px] text-base"
        >
          <Kbd
            keys={["Mod", "Shift", "Print Screen or System Request"]}
            platform="other"
          />
        </Text>
        <Text
          role="group"
          aria-label="Short label"
          className="w-[120px] text-base"
        >
          <Kbd>Esc</Kbd>
        </Text>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvas, step }) => {
    await step("a key is a <kbd> in the sentence", async () => {
      const key = canvas.getByText("Esc", { selector: "p kbd" });
      await expect(key.closest("p")?.textContent).toBe("Press Esc to close.");
    });

    await step("a shortcut nests one <kbd> per key", async () => {
      const group = canvas.getByRole("group", { name: "Other shortcut" });
      const shortcut = group.querySelector("kbd");
      await expect(shortcut?.querySelectorAll("kbd")).toHaveLength(2);
      await expect(shortcut?.textContent).toBe("Ctrl K");
    });

    await step("a symbol is read by its name", async () => {
      const apple = within(
        canvas.getByRole("group", { name: "Apple shortcut" }),
      );
      await expect(
        apple.getByRole("img", { name: "Command" }),
      ).toHaveTextContent("⌘");
      const translated = within(
        canvas.getByRole("group", { name: "Translated shortcut" }),
      );
      await expect(
        translated.getByRole("img", { name: "Commande" }),
      ).toBeInTheDocument();
    });

    await step("Mod follows the user's platform", async () => {
      const own = canvas.getByRole("group", { name: "Own shortcut" });
      const isApple = /^(?:Mac|iP)/.test(window.navigator.platform);
      await expect(own.textContent).toBe(isApple ? "⌘ K" : "Ctrl K");
    });

    await step("the keys never grow their line", async () => {
      await document.fonts.ready;
      for (const size of ["xs", "sm", "base", "xl", "4xl"]) {
        const plain = canvas.getByRole("group", { name: `${size} plain` });
        const withKeys = canvas.getByRole("group", {
          name: `${size} with keys`,
        });
        await expect(heightOf(withKeys)).toBe(heightOf(plain));
      }
    });

    await step("a key of one sign is a square", async () => {
      const keys = canvas
        .getByRole("group", { name: "Apple shortcut" })
        .querySelectorAll<HTMLElement>("kbd kbd");
      await expect(keys).toHaveLength(2);
      for (const key of keys) {
        const { width, height } = key.getBoundingClientRect();
        await expect(Math.abs(width - height)).toBeLessThan(1);
      }
    });

    await step("the keys of a shortcut stand one space apart", async () => {
      const line = canvas.getByRole("group", { name: "base with keys" });
      const [shift, k] = [...line.querySelectorAll("kbd kbd")]
        .slice(1)
        .map((key) => key.getBoundingClientRect());
      const esc = within(line).getByText("Esc").getBoundingClientRect();
      const gap = k!.left - shift!.right;
      await expect(gap).toBeGreaterThan(3);
      await expect(gap).toBeCloseTo(esc.left - k!.right, 1);
    });

    await step("a shortcut wraps as a whole", async () => {
      const line = canvas.getByRole("group", { name: "Narrow line" });
      const tops = [...line.querySelectorAll("kbd kbd")].map(
        (key) => key.getBoundingClientRect().top,
      );
      await expect(tops).toHaveLength(3);
      await expect(new Set(tops).size).toBe(1);
    });

    await step("a shortcut wider than its line wraps in it", async () => {
      const line = canvas.getByRole("group", { name: "Long shortcut" });
      const lineRight = line.getBoundingClientRect().right;
      const keys = [...line.querySelectorAll("kbd kbd")];
      await expect(keys).toHaveLength(3);
      for (const key of keys) {
        await expect(key.getBoundingClientRect().right).toBeLessThanOrEqual(
          lineRight,
        );
      }
    });

    await step("a label longer than its line is cut", async () => {
      const line = canvas.getByRole("group", { name: "Long label" });
      const key = within(line).getByText("Print Screen or System Request");
      await expect(key.scrollWidth).toBeGreaterThan(key.clientWidth);
      await expect(key.getBoundingClientRect().right).toBeLessThanOrEqual(
        line.getBoundingClientRect().right,
      );
      await expect(heightOf(line)).toBe(
        heightOf(canvas.getByRole("group", { name: "Short label" })),
      );
    });
  },
};
