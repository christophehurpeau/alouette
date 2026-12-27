import { expect, fn, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileTextRegularIcon } from "alouette-icons/phosphor-icons/FileText";
import { FolderRegularIcon } from "alouette-icons/phosphor-icons/Folder";
import { ImageRegularIcon } from "alouette-icons/phosphor-icons/Image";
import { type ReactNode, useState } from "react";
import type { GestureResponderEvent } from "react-native";
import type { AccentOrNeutral } from "../../core/AlouetteConfig";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { DensityScope } from "../containers/DensityScope";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { BarList, type BarListProps } from "./BarList";
import { BarListItem } from "./BarListItem";

type ThisStory = StoryObj<typeof BarList>;

export default {
  title: "alouette/Data/BarList",
  component: BarList,
  parameters: {
    componentSubtitle:
      "A ranked list whose rows each lie on a bar showing their share: top pages, sales by country, storage by folder",
  },
  argTypes: {
    max: { control: "number" },
    accent: { control: "select", options: neutralAndAccents },
    "aria-label": { control: "text" },
  },
} satisfies Meta<typeof BarList>;

export const BarListPreviewStory: ThisStory = {
  name: "BarList Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { "aria-label": "Sales by country" },
  render: (args) => (
    <View className="max-w-[480px]">
      <BarList {...args}>
        <BarListItem label="Germany" value={1204} valueLabel="1,204" />
        <BarListItem label="France" value={873} />
        <BarListItem label="Canada" value={312} />
        <BarListItem label="Japan" value={96} />
      </BarList>
    </View>
  ),
};

type CountryListProps = Pick<BarListProps, "accent" | "aria-label" | "max">;

function CountryList(props: CountryListProps): ReactNode {
  return (
    <BarList {...props}>
      <BarListItem label="Germany" value={420} />
      <BarListItem label="France" value={315} />
      <BarListItem label="Canada" value={105} />
      <BarListItem label="Japan" value={42} />
    </BarList>
  );
}

function StorageList(): ReactNode {
  return (
    <BarList aria-label="Storage by folder">
      <BarListItem
        label="Photos"
        value={48.2}
        valueLabel="48.2 GB"
        icon={<ImageRegularIcon />}
      />
      <BarListItem
        label="Projects"
        value={12.6}
        valueLabel="12.6 GB"
        icon={<FolderRegularIcon />}
      />
      <BarListItem
        label="Documents"
        value={0.9}
        valueLabel="900 MB"
        icon={<FileTextRegularIcon />}
      />
    </BarList>
  );
}

// Routing belongs to the app: the anchor must not follow its own href.
function stayOnPage(event: GestureResponderEvent): void {
  event.preventDefault();
}

function PageList({
  "aria-label": ariaLabel = "Pages by views",
}: Pick<BarListProps, "aria-label">): ReactNode {
  return (
    <BarList aria-label={ariaLabel}>
      <BarListItem
        label="/docs/getting-started"
        value={12_480}
        valueLabel="12,480"
        href="/docs/getting-started"
        onPress={stayOnPage}
      />
      <BarListItem
        label="/pricing"
        value={8121}
        valueLabel="8,121"
        href="/pricing"
        onPress={stayOnPage}
      />
      <BarListItem
        label="/blog/releases"
        value={1904}
        valueLabel="1,904"
        href="/blog/releases"
        onPress={stayOnPage}
      />
      <BarListItem label="Other pages" value={640} valueLabel="640" />
    </BarList>
  );
}

function AccentBarList({ accent }: { accent: AccentOrNeutral }): ReactNode {
  return (
    <View className="gap-xs">
      <Text className="text-sm text-muted">{accent}</Text>
      <CountryList accent={accent} aria-label={`Countries, ${accent}`} />
    </View>
  );
}

export const BarListVariantsStory: ThisStory = {
  name: "BarList Variants",
  render: () => (
    <Story>
      <Story.Section title="Plain">
        <View className="max-w-[480px]">
          <CountryList aria-label="Sales by country" />
        </View>
      </Story.Section>

      <Story.Section title="Icons and formatted values">
        <View className="max-w-[480px]">
          <StorageList />
        </View>
      </Story.Section>

      <Story.Section title="Share of a max">
        <View className="max-w-[480px]">
          <BarList max={100} aria-label="Traffic by browser">
            <BarListItem label="Chrome" value={61} valueLabel="61%" />
            <BarListItem label="Safari" value={24} valueLabel="24%" />
            <BarListItem label="Firefox" value={9} valueLabel="9%" />
          </BarList>
        </View>
      </Story.Section>

      <Story.Section title="Zero, negative and tiny values">
        <View className="max-w-[480px]">
          <BarList aria-label="Net new subscribers">
            <BarListItem label="Newsletter" value={5000} />
            <BarListItem label="Podcast" value={1} />
            <BarListItem label="Forum" value={0} />
            <BarListItem label="Paper edition" value={-120} />
          </BarList>
        </View>
      </Story.Section>

      <Story.Section title="One dominant value">
        <View className="max-w-[480px]">
          <BarList aria-label="Commits by repository">
            <BarListItem
              label="alouette/alouette"
              value={18_420}
              valueLabel="18,420"
            />
            <BarListItem label="octo-org/website" value={211} />
            <BarListItem label="octo-org/icons" value={86} />
            <BarListItem label="octo-org/examples" value={12} />
          </BarList>
        </View>
      </Story.Section>

      <Story.Section title="Pressable rows">
        <View className="max-w-[480px]">
          <PageList />
        </View>
      </Story.Section>

      <Story.Section title="In a surface">
        <Box className="surface max-w-[480px]">
          <CountryList aria-label="Sales by country, in a surface" />
        </Box>
        <Box className="surface max-w-[480px]">
          <PageList aria-label="Pages by views, in a surface" />
        </Box>
        <Box accent="info" className="surface max-w-[480px]">
          <CountryList aria-label="Sales by country, in an accented surface" />
        </Box>
      </Story.Section>

      <Story.Section title="Accents">
        <View className="max-w-[480px] gap-l">
          <AccentBarList accent="neutral" />
          <AccentBarList accent="brand" />
          <AccentBarList accent="danger" />
          <AccentBarList accent="info" />
          <AccentBarList accent="success" />
          <AccentBarList accent="warning" />
        </View>
      </Story.Section>

      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <View className="max-w-[480px] gap-l">
            <StorageList />
            <PageList aria-label="Pages by views, compact" />
          </View>
        </DensityScope>
      </Story.Section>

      <Story.Section title="Long texts in a narrow frame">
        <View className="w-[320px] gap-l">
          <BarList aria-label="Longest pages">
            <BarListItem
              label="/docs/guides/migrating-from-another-design-system"
              value={930}
            />
            <BarListItem
              label="/docs/guides/composing-an-accessible-listbox"
              value={210}
              icon={<FileTextRegularIcon />}
            />
            <BarListItem
              label="/docs/guides/publishing-a-palette-for-your-brand"
              value={95}
              onPress={() => {}}
            />
          </BarList>
          <BarList aria-label="Longest values">
            <BarListItem
              label="Continuous integration"
              value={1260}
              valueLabel="1,260 of 3,000 minutes this month"
            />
            <BarListItem
              label="Previews"
              value={310}
              valueLabel="310 minutes"
            />
          </BarList>
        </View>
      </Story.Section>
    </Story>
  ),
};

function RefreshedList(): ReactNode {
  const [refreshed, setRefreshed] = useState(false);
  return (
    <>
      <BarList aria-label="Refreshed">
        <BarListItem label="Search" value={200} />
        <BarListItem label="Newsletter" value={refreshed ? 150 : 50} />
      </BarList>
      <Button
        text="Refresh"
        onPress={() => {
          setRefreshed((current) => !current);
        }}
      />
    </>
  );
}

export const BarListTestsStory: ThisStory = {
  name: "BarList Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Rows">
        <View className="w-[480px]">
          <BarList aria-label="Rows">
            <BarListItem label="Germany" value={1200} valueLabel="1,200" />
            <BarListItem label="France" value={600} />
            <BarListItem label="Canada" value={0} />
            <BarListItem label="Japan" value={-30} />
          </BarList>
        </View>
      </Story.Section>
      <Story.Section title="Max">
        <View className="w-[480px]">
          <BarList max={100} aria-label="Max">
            <BarListItem label="Chrome" value={61} valueLabel="61%" />
            <BarListItem label="Over" value={140} valueLabel="140%" />
          </BarList>
        </View>
      </Story.Section>
      <Story.Section title="Refreshed">
        <View className="w-[480px]">
          <RefreshedList />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const rowsOf = (name: string): HTMLElement[] =>
      within(canvas.getByRole("list", { name })).getAllByRole("listitem");
    // What a screen reader goes through: the hidden parts removed.
    const spokenTextOf = (row: HTMLElement): string => {
      const copy = row.cloneNode(true) as HTMLElement;
      for (const hidden of copy.querySelectorAll("[aria-hidden=true]")) {
        hidden.remove();
      }
      return copy.textContent;
    };
    const barRatioOf = (row: HTMLElement): number => {
      const bar = row.querySelector<HTMLElement>("[style*='width']")!;
      return (
        bar.getBoundingClientRect().width /
        bar.parentElement!.getBoundingClientRect().width
      );
    };

    const rows = rowsOf("Rows");
    await expect(rows.map((row) => spokenTextOf(row))).toEqual([
      "Germany, 1,200",
      "France, 600",
      "Canada, 0",
      "Japan, -30",
    ]);
    await expect(canvas.queryByRole("progressbar")).toBeNull();
    await expect(canvas.queryByRole("meter")).toBeNull();
    for (const row of rows) {
      await expect(row.getBoundingClientRect().height).toBe(44);
    }

    // No transition runs on the first render: the bars are at their values.
    await expect(barRatioOf(rows[0]!)).toBeCloseTo(1, 3);
    await expect(barRatioOf(rows[1]!)).toBeCloseTo(0.5, 3);
    await expect(barRatioOf(rows[2]!)).toBe(0);
    await expect(barRatioOf(rows[3]!)).toBe(0);
    // The bars compare only over tracks of one width, whatever their values.
    const trackWidths = rows.map(
      (row) =>
        row
          .querySelector("[style*='width']")!
          .parentElement!.getBoundingClientRect().width,
    );
    await expect(new Set(trackWidths).size).toBe(1);

    const [chrome, over] = rowsOf("Max");
    await expect(barRatioOf(chrome!)).toBeCloseTo(0.61, 3);
    await expect(barRatioOf(over!)).toBeCloseTo(1, 3);

    const [, newsletter] = rowsOf("Refreshed");
    await expect(barRatioOf(newsletter!)).toBeCloseTo(0.25, 3);
    await userEvent.click(canvas.getByRole("button", { name: "Refresh" }));
    finishAnimations();
    await expect(barRatioOf(newsletter!)).toBeCloseTo(0.75, 3);
  },
};

export const BarListPressableTestsStory: StoryObj<{
  onOpen: () => void;
  onFilter: () => void;
}> = {
  name: "BarList Pressable Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onOpen: fn(), onFilter: fn() },
  render: ({ onOpen, onFilter }) => (
    <Story noDarkMode>
      <Story.Section title="Pressable">
        <View className="w-[480px]">
          <BarList aria-label="Pages by views">
            <BarListItem
              label="/pricing"
              value={8000}
              valueLabel="8,000"
              href="/pricing"
              onPress={(event) => {
                event.preventDefault();
                onOpen();
              }}
            />
            <BarListItem
              label="/blog"
              value={2000}
              valueLabel="2,000"
              onPress={onFilter}
            />
            <BarListItem label="Other pages" value={640} />
          </BarList>
        </View>
      </Story.Section>
      <Story.Section title="Compact">
        <DensityScope density="compact">
          <BarList aria-label="Compact">
            <BarListItem label="/docs" value={10} onPress={onFilter} />
            <BarListItem label="Other" value={4} />
          </BarList>
        </DensityScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const list = within(canvas.getByRole("list", { name: "Pages by views" }));
    const rows = list.getAllByRole("listitem");
    await expect(rows).toHaveLength(3);

    const link = list.getByRole("link", { name: "/pricing, 8,000" });
    await expect(link).toHaveAttribute("href", "/pricing");
    await userEvent.click(link);
    await expect(args.onOpen).toHaveBeenCalledTimes(1);

    const button = list.getByRole("button", { name: "/blog, 2,000" });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).outlineWidth).toBe("2px");
    await userEvent.keyboard("{Enter}");
    await expect(args.onFilter).toHaveBeenCalledTimes(1);

    for (const pressable of [link, button]) {
      await expect(pressable.getBoundingClientRect().height).toBe(44);
    }
    // The display-only row keeps the geometry of the pressable ones.
    const barLeftOf = (row: HTMLElement): number =>
      row.querySelector("[style*='width']")!.getBoundingClientRect().left;
    const valueRightOf = (row: HTMLElement, value: string): number =>
      within(row).getByText(value).getBoundingClientRect().right;
    await expect(barLeftOf(rows[2]!)).toBe(barLeftOf(rows[0]!));
    await expect(valueRightOf(rows[2]!, "640")).toBeCloseTo(
      valueRightOf(rows[0]!, "8,000"),
      1,
    );

    const compactList = within(canvas.getByRole("list", { name: "Compact" }));
    for (const row of compactList.getAllByRole("listitem")) {
      await expect(row.getBoundingClientRect().height).toBe(36);
    }
  },
};
