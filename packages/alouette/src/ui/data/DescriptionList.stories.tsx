import { expect, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { ExternalLinkText } from "../actions/ExternalLinkText";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { Paragraph, Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { Badge } from "./Badge";
import { Code } from "./Code";
import { DescriptionItem } from "./DescriptionItem";
import { DescriptionList, type DescriptionListProps } from "./DescriptionList";
import { EditableItem } from "./EditableItem";

type ThisStory = StoryObj<typeof DescriptionList>;

function OrderList(props: Omit<DescriptionListProps, "children">): ReactNode {
  return (
    <DescriptionList {...(props as DescriptionListProps)}>
      <DescriptionItem label="Order">#2048</DescriptionItem>
      <DescriptionItem label="Placed on">12 August 2026</DescriptionItem>
      <DescriptionItem label="Customer">Ada Lovelace</DescriptionItem>
      <DescriptionItem label="Organization">alouette</DescriptionItem>
      <DescriptionItem label="Total">128.00 EUR</DescriptionItem>
    </DescriptionList>
  );
}

function RichList(props: Omit<DescriptionListProps, "children">): ReactNode {
  return (
    <DescriptionList {...(props as DescriptionListProps)}>
      <DescriptionItem label="Status">
        <Badge accent="success">Paid</Badge>
      </DescriptionItem>
      <DescriptionItem label="Reference">
        <Text className="text-base">
          <Code>ord_7f3a91c2</Code>
        </Text>
      </DescriptionItem>
      <DescriptionItem label="Invoice">
        <Text className="text-base">
          <ExternalLinkText href="https://example.com/2048" text="INV-2048" />
        </Text>
      </DescriptionItem>
      <DescriptionItem label="Ship to">
        <Text className="text-base">Ada Lovelace</Text>
        <Text className="text-base">12 St James Square</Text>
        <Text className="text-base text-muted">London</Text>
      </DescriptionItem>
      <DescriptionItem label="Items">{3} books</DescriptionItem>
      <DescriptionItem label="Tracking number" />
    </DescriptionList>
  );
}

function LongList(props: Omit<DescriptionListProps, "children">): ReactNode {
  return (
    <DescriptionList {...(props as DescriptionListProps)}>
      <DescriptionItem label="Contact for deliveries outside business hours">
        Ada Lovelace
      </DescriptionItem>
      <DescriptionItem label="Instructions">
        Leave the parcel with the caretaker on the ground floor. When nobody
        answers, ring the second bell on the left and wait for the gate to open
        before driving into the courtyard.
      </DescriptionItem>
      <DescriptionItem label="Callback">
        https://example.com/octo-org/deliveries/2048/confirmations?token=7f3a91c27f3a91c27f3a91c2
      </DescriptionItem>
      <DescriptionItem label="Subject">
        <Text numberOfLines={1} className="text-base">
          Your order 2048 left the warehouse this morning and reaches the
          courtyard before noon tomorrow, weather permitting
        </Text>
      </DescriptionItem>
    </DescriptionList>
  );
}

function NarrowCard({ children }: { children: ReactNode }): ReactNode {
  return <Box className="surface-flat surface-sm w-[320px]">{children}</Box>;
}

export default {
  title: "alouette/Data/DescriptionList",
  component: DescriptionList,
  parameters: {
    componentSubtitle:
      "Read-only label and value pairs: the details of an order, an account, a record.",
  },
  argTypes: {
    layout: { control: "select", options: ["stacked", "inline", "grid"] },
    labelWidth: { control: "number" },
    columns: { control: "select", options: [2, 3] },
    divided: { control: "boolean" },
    emptyValue: { control: "text" },
  },
} satisfies Meta<typeof DescriptionList>;

export const DescriptionListPreviewStory: ThisStory = {
  name: "DescriptionList Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { layout: "inline" },
  render: ({ children, ...args }) => <OrderList {...args} />,
};

export const DescriptionListVariantsStory: ThisStory = {
  name: "DescriptionList Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="Stacked">
        <OrderList />
      </Story.Section>
      <Story.Section withSurface title="Stacked, divided">
        <OrderList divided />
      </Story.Section>
      <Story.Section withSurface title="Inline">
        <OrderList layout="inline" />
      </Story.Section>
      <Story.Section withSurface title="Inline, divided">
        <OrderList divided layout="inline" />
      </Story.Section>
      <Story.Section withSurface title="Inline, label column of 240px">
        <LongList divided layout="inline" labelWidth={240} />
      </Story.Section>
      <Story.Section withSurface title="Grid of 2 columns">
        <OrderList layout="grid" />
      </Story.Section>
      <Story.Section withSurface title="Grid of 3 columns">
        <OrderList layout="grid" columns={3} />
      </Story.Section>

      <Story.Section withSurface title="Rich and missing values, stacked">
        <RichList />
      </Story.Section>
      <Story.Section withSurface title="Rich and missing values, inline">
        <RichList divided layout="inline" />
      </Story.Section>
      <Story.Section withSurface title="Rich and missing values, grid">
        <RichList layout="grid" columns={3} />
      </Story.Section>
      <Story.Section withSurface title="Custom empty value">
        <DescriptionList layout="inline" emptyValue="Not provided">
          <DescriptionItem label="Phone" />
        </DescriptionList>
      </Story.Section>

      <Story.Section withSurface title="Long content, stacked">
        <LongList />
      </Story.Section>
      <Story.Section withSurface title="Long content, inline">
        <LongList layout="inline" />
      </Story.Section>
      <Story.Section withSurface title="Long content, grid">
        <LongList layout="grid" columns={3} />
      </Story.Section>

      <Story.Section title="Narrow">
        <View className="flex-row flex-wrap items-start gap-m">
          <NarrowCard>
            <RichList divided layout="inline" />
          </NarrowCard>
          <NarrowCard>
            <LongList layout="inline" />
          </NarrowCard>
          <NarrowCard>
            <OrderList layout="grid" columns={3} />
          </NarrowCard>
        </View>
      </Story.Section>

      <Story.Section withSurface title="Compact density">
        <DensityScope density="compact">
          <OrderList divided layout="inline" />
        </DensityScope>
      </Story.Section>

      <Story.Section withSurface title="Beside an EditableItem">
        <View className="gap-control-inset">
          <EditableItem
            label="Display name"
            summary={<Text className="text-base">Ada Lovelace</Text>}
            editAriaLabel="Edit display name"
            onEdit={() => {}}
          />
          <DescriptionList layout="inline">
            <DescriptionItem label="Account ID">usr_7f3a91c2</DescriptionItem>
            <DescriptionItem label="Member since">
              12 August 2026
            </DescriptionItem>
          </DescriptionList>
        </View>
      </Story.Section>
    </Story>
  ),
};

function NoteItem({ note }: { note: string }): ReactNode {
  return <DescriptionItem label="Note">{note}</DescriptionItem>;
}

function getPair(term: HTMLElement): HTMLElement {
  const pair = term.parentElement;
  if (!pair) throw new Error("The label is outside of a pair");
  return pair;
}

function getValue(list: HTMLElement, label: string): HTMLElement {
  const term = within(list)
    .getAllByRole("term")
    .find((element) => element.textContent === label);
  if (!term) throw new Error(`No "${label}" in the list`);
  return within(getPair(term)).getByRole("definition");
}

export const DescriptionListTestsStory: ThisStory = {
  name: "DescriptionList Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Lists">
        <View role="group" aria-label="Wide inline" className="w-[600px]">
          <DescriptionList divided layout="inline">
            <>
              <DescriptionItem label="Status">
                <Badge>Paid</Badge>
              </DescriptionItem>
              <DescriptionItem label="Contact for deliveries outside business hours">
                Ada Lovelace
              </DescriptionItem>
            </>
            {null}
            <DescriptionItem label="Invoice">
              <Text className="text-base">
                <ExternalLinkText
                  href="https://example.com/2048"
                  text="INV-2048"
                />
              </Text>
            </DescriptionItem>
            <DescriptionItem label="Items">{3} books</DescriptionItem>
            <DescriptionItem label="Returned">{0}</DescriptionItem>
            <DescriptionItem label="Callback">
              https://example.com/octo-org/deliveries/2048/confirmations?token=7f3a91c27f3a91c27f3a91c2
            </DescriptionItem>
            <DescriptionItem label="Tracking number">{null}</DescriptionItem>
            <NoteItem note="" />
          </DescriptionList>
        </View>
        <View role="group" aria-label="Narrow inline" className="w-[320px]">
          <LongList layout="inline" />
        </View>
        <View role="group" aria-label="Wide grid" className="w-[700px]">
          <OrderList layout="grid" columns={3} />
        </View>
        <View role="group" aria-label="Medium grid" className="w-[460px]">
          <OrderList layout="grid" columns={3} />
        </View>
        <View role="group" aria-label="Narrow grid" className="w-[320px]">
          <OrderList layout="grid" columns={3} />
        </View>
        <Paragraph>End of the lists.</Paragraph>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const lefts = (elements: HTMLElement[]): number[] =>
      elements.map((element) =>
        Math.round(element.getBoundingClientRect().left),
      );

    await step("a description list ties each value to its label", async () => {
      const list = canvas.getByRole("group", { name: "Wide inline" });
      const terms = within(list).getAllByRole("term");
      await expect(terms).toHaveLength(8);
      for (const term of terms) {
        await expect(term.tagName).toBe("DT");
        await expect(term.nextElementSibling?.tagName).toBe("DD");
        await expect(term.parentElement?.parentElement?.tagName).toBe("DL");
      }
      await expect(getValue(list, "Status")).toHaveTextContent("Paid");
      await expect(getValue(list, "Items")).toHaveTextContent("3 books");
      await expect(getValue(list, "Returned")).toHaveTextContent("0");
    });

    await step("a missing value reads as such", async () => {
      const list = canvas.getByRole("group", { name: "Wide inline" });
      await expect(getValue(list, "Tracking number")).toHaveTextContent("None");
      await expect(getValue(list, "Note")).toHaveTextContent("None");
    });

    await step("a hairline is drawn between two items only", async () => {
      const list = canvas.getByRole("group", { name: "Wide inline" });
      const widths = within(list)
        .getAllByRole("term")
        .map((term) => getComputedStyle(getPair(term)).borderTopWidth);
      await expect(widths).toEqual([
        "0px",
        ...widths.slice(1).map(() => "1px"),
      ]);
    });

    await step("inline values share one column", async () => {
      const list = canvas.getByRole("group", { name: "Wide inline" });
      const values = within(list).getAllByRole("definition");
      const listLeft = Math.round(list.getBoundingClientRect().left);
      await expect(new Set(lefts(values))).toEqual(new Set([listLeft + 176]));
      for (const value of values) {
        await expect(value.scrollWidth).toBeLessThanOrEqual(value.clientWidth);
      }
    });

    await step("a value sits on the line of its label", async () => {
      const list = within(canvas.getByRole("group", { name: "Wide inline" }));
      const middle = (text: string): number => {
        const rect = list.getByText(text).getBoundingClientRect();
        return rect.top + rect.height / 2;
      };
      for (const [label, value] of [
        ["Status", "Paid"],
        ["Invoice", "INV-2048"],
        ["Items", "3 books"],
      ] as const) {
        await expect(Math.abs(middle(label) - middle(value))).toBeLessThan(1.5);
      }
    });

    await step("a narrow inline list stacks every item", async () => {
      const list = canvas.getByRole("group", { name: "Narrow inline" });
      for (const term of within(list).getAllByRole("term")) {
        const value = within(getPair(term))
          .getByRole("definition")
          .getBoundingClientRect();
        const label = term.getBoundingClientRect();
        await expect(value.top).toBeGreaterThanOrEqual(label.bottom);
        await expect(Math.round(value.left)).toBe(Math.round(label.left));
        await expect(Math.round(value.width)).toBe(320);
        await expect(Math.round(label.width)).toBe(320);
      }
    });

    await step("a grid takes the columns its width holds", async () => {
      const columnCount = (name: string): number =>
        new Set(
          lefts(
            within(canvas.getByRole("group", { name })).getAllByRole("term"),
          ),
        ).size;
      await expect(columnCount("Wide grid")).toBe(3);
      await expect(columnCount("Medium grid")).toBe(2);
      await expect(columnCount("Narrow grid")).toBe(1);
    });
  },
};
