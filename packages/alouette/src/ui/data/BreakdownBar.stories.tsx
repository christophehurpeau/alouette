import {
  expect,
  fireEvent,
  screen,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { BreakdownBar, type BreakdownPart } from "./BreakdownBar";
import { ChartLegend } from "./ChartLegend";

type ThisStory = StoryObj<typeof BreakdownBar>;

export default {
  title: "alouette/Data/BreakdownBar",
  component: BreakdownBar,
  parameters: {
    componentSubtitle:
      "A total and the parts it is made of, on one bar: storage by type, votes by person",
  },
  argTypes: {
    parts: { control: "object" },
    max: { control: "number" },
    withTooltips: { control: "boolean" },
    "aria-label": { control: "text" },
  },
} satisfies Meta<typeof BreakdownBar>;

export const BreakdownBarPreviewStory: ThisStory = {
  name: "BreakdownBar Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    "aria-label": "48 GB of photos and 31 GB of videos",
    parts: [
      {
        key: "photos",
        label: "Photos",
        colorClassName: "bg-mark-brand",
        value: 48,
        valueLabel: "48 GB",
      },
      {
        key: "videos",
        label: "Videos",
        colorClassName: "bg-mark-brand-opposed",
        value: 31,
        valueLabel: "31 GB",
      },
    ],
  },
  render: (args) => (
    <View className="max-w-[480px]">
      <BreakdownBar {...args} />
    </View>
  ),
};

function gigabytes(value: number): Pick<BreakdownPart, "value" | "valueLabel"> {
  return { value, valueLabel: `${value} GB` };
}

interface StorageProps {
  photos: number;
  videos: number;
  documents?: number;
  music?: number;
  free?: number;
}

function storageParts({
  photos,
  videos,
  documents,
  music,
  free,
}: StorageProps): BreakdownPart[] {
  return [
    {
      key: "photos",
      label: "Photos",
      colorClassName: "bg-mark-brand",
      ...gigabytes(photos),
    },
    {
      key: "videos",
      label: "Videos",
      colorClassName: "bg-mark-brand-opposed",
      ...gigabytes(videos),
    },
    ...(documents === undefined
      ? []
      : [
          {
            key: "documents",
            label: "Documents",
            colorClassName: "bg-mark-brand-near",
            ...gigabytes(documents),
          },
        ]),
    ...(music === undefined
      ? []
      : [
          {
            key: "music",
            label: "Music",
            colorClassName: "bg-mark-brand-far",
            ...gigabytes(music),
          },
        ]),
    ...(free === undefined
      ? []
      : [
          {
            key: "free",
            label: "Free",
            colorClassName: "bg-mark-neutral",
            ...gigabytes(free),
          },
        ]),
  ];
}

/** The bar says nothing that its legend does not. */
function Storage(props: StorageProps): ReactNode {
  const parts = storageParts(props);
  return (
    <View className="gap-xs">
      <BreakdownBar aria-hidden parts={parts} />
      <ChartLegend entries={parts} />
    </View>
  );
}

interface VotesProps {
  /** Of each member, the one reading first. */
  counts: readonly number[];
  "aria-label": string;
}

/** Nobody is named but the reader: the legend cannot list the parts. */
function Votes({ counts, "aria-label": ariaLabel }: VotesProps): ReactNode {
  return (
    <BreakdownBar
      withTooltips
      aria-label={ariaLabel}
      parts={counts.map((count, index) => ({
        key: String(index),
        label: index === 1 ? "You" : "Another member",
        colorClassName: index === 1 ? "bg-mark-brand" : "bg-mark-neutral",
        value: count,
        valueLabel: `${count} votes`,
      }))}
    />
  );
}

interface TeamRowProps {
  name: string;
  features: number;
  fixes: number;
}

function TeamRow({ name, features, fixes }: TeamRowProps): ReactNode {
  return (
    <View className="gap-xxs">
      <View className="flex-row justify-between gap-m">
        <Text className="shrink text-sm">{name}</Text>
        <Text className="text-sm tabular-nums">{features + fixes}</Text>
      </View>
      <BreakdownBar
        max={60}
        aria-label={`${features} features, ${fixes} fixes`}
        className="h-[12px]"
        parts={[
          {
            key: "features",
            label: "Features",
            colorClassName: "bg-mark-brand",
            value: features,
            valueLabel: String(features),
          },
          {
            key: "fixes",
            label: "Fixes",
            colorClassName: "bg-mark-brand-opposed",
            value: fixes,
            valueLabel: String(fixes),
          },
        ]}
      />
    </View>
  );
}

/** All alike, but for a long tail of single votes with `tail`. */
function memberCounts(length: number, tail = false): number[] {
  return Array.from({ length }, (_, index) =>
    tail && index > length / 3 ? 1 : 20,
  );
}

export const BreakdownBarVariantsStory: ThisStory = {
  name: "BreakdownBar Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="With a legend">
        <View className="max-w-[480px] gap-l">
          <Storage photos={48} videos={31} />
          <Storage photos={48} videos={31} documents={12} />
          <Storage photos={48} videos={31} documents={12} music={9} free={18} />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Zero, tiny and dominant parts">
        <View className="max-w-[480px] gap-l">
          <Storage photos={48} videos={0} documents={12} />
          <Storage photos={980} videos={19} documents={0.1} />
          <Storage photos={48} videos={0} />
          <Storage photos={0} videos={0} />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Shares of less than 1">
        <View className="max-w-[480px]">
          <Storage photos={0.3} videos={0.2} />
        </View>
      </Story.Section>

      <Story.Section withSurface title="Compared on one max">
        <View className="max-w-[480px] gap-sm">
          <ChartLegend
            entries={[
              {
                key: "features",
                label: "Features",
                colorClassName: "bg-mark-brand",
              },
              {
                key: "fixes",
                label: "Fixes",
                colorClassName: "bg-mark-brand-opposed",
              },
            ]}
          />
          <TeamRow name="alouette" features={42} fixes={18} />
          <TeamRow name="octo-org" features={12} fixes={21} />
          <TeamRow name="A team with a single fix" features={0} fixes={1} />
        </View>
      </Story.Section>

      <Story.Section withSurface title="With tooltips">
        <View className="max-w-[480px] gap-l">
          <Votes
            aria-label="2 of 6 members cast half of the votes"
            counts={[30, 24, 20, 12, 5, 1]}
          />
          <Votes aria-label="Nobody voted" counts={[]} />
          <BreakdownBar
            withTooltips
            max={200}
            aria-label="97 GB used of 200 GB"
            parts={storageParts({ photos: 48, videos: 31, documents: 18 })}
          />
          <View className="flex-row items-center gap-m">
            <Text className="text-sm">Storage</Text>
            <BreakdownBar
              withTooltips
              aria-label="79 GB of photos and videos"
              className="flex-1"
              parts={storageParts({ photos: 48, videos: 31 })}
            />
          </View>
        </View>
      </Story.Section>

      <Story.Section withSurface title="Many parts on a phone">
        <View className="w-[311px] gap-l">
          <Votes aria-label="40 members" counts={memberCounts(40)} />
          <Votes aria-label="41 members" counts={memberCounts(41)} />
          <Votes aria-label="150 members" counts={memberCounts(150)} />
          <Votes
            aria-label="150 members, a long tail"
            counts={memberCounts(150, true)}
          />
        </View>
      </Story.Section>

      <Story.Section title="Outside a surface, and in an accented one">
        <View className="max-w-[480px] gap-l">
          <Storage photos={48} videos={31} free={18} />
          <Box accent="info" className="surface">
            <Storage photos={48} videos={31} free={18} />
          </Box>
        </View>
      </Story.Section>

      <Story.Section withSurface title="Narrow">
        <View className="w-[240px]">
          <Storage photos={48} videos={31} documents={12} music={9} free={18} />
        </View>
      </Story.Section>
    </Story>
  ),
};

function CleanedStorage(): ReactNode {
  const [photos, setPhotos] = useState(50);
  return (
    <>
      <BreakdownBar
        max={200}
        aria-label="Cleaned storage"
        parts={storageParts({ photos, videos: 50 })}
      />
      <Button
        text="Clean up"
        onPress={() => {
          setPhotos(150);
        }}
      />
    </>
  );
}

function marksOf(bar: HTMLElement): HTMLElement[] {
  return [...bar.querySelectorAll<HTMLElement>(".keep-color")];
}

function widthsOf(bar: HTMLElement): number[] {
  return marksOf(bar).map((mark) => mark.getBoundingClientRect().width);
}

export const BreakdownBarTestsStory: ThisStory = {
  name: "BreakdownBar Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Widths">
        <View className="w-[304px] gap-m">
          <BreakdownBar
            aria-label="Three parts"
            parts={storageParts({ photos: 50, videos: 25, documents: 25 })}
          />
          <BreakdownBar
            aria-label="Less than 1"
            parts={storageParts({ photos: 0.3, videos: 0.1 })}
          />
          <BreakdownBar
            aria-label="A zero"
            parts={storageParts({ photos: 50, videos: 0, documents: 50 })}
          />
          <BreakdownBar
            aria-label="A tiny one"
            parts={storageParts({ photos: 9999, videos: 1 })}
          />
          <BreakdownBar
            max={200}
            aria-label="Half of max"
            parts={storageParts({ photos: 50, videos: 50 })}
          />
          <BreakdownBar
            max={10}
            aria-label="Over max"
            parts={storageParts({ photos: 50, videos: 50 })}
          />
          <BreakdownBar
            max={6000}
            aria-label="Half of max, joined"
            parts={memberCounts(150).map((count, index) => ({
              key: String(index),
              label: "A member",
              colorClassName: "bg-mark-neutral",
              value: count,
              valueLabel: `${count} votes`,
            }))}
          />
          <BreakdownBar
            aria-label="Nothing"
            parts={storageParts({ photos: 0, videos: 0 })}
          />
        </View>
      </Story.Section>
      <Story.Section title="Behind its legend">
        <Storage photos={50} videos={50} />
      </Story.Section>
      <Story.Section title="Changing">
        <View className="w-[302px] gap-m">
          <CleanedStorage />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const barOf = (name: string): HTMLElement =>
      canvas.getByRole("img", { name });
    const expectWidths = async (
      name: string,
      expected: number[],
    ): Promise<void> => {
      const widths = widthsOf(barOf(name));
      await expect(widths).toHaveLength(expected.length);
      for (const [index, width] of widths.entries()) {
        await expect(width).toBeCloseTo(expected[index]!, 0);
      }
    };

    // 304px less the gaps of 2px.
    await expectWidths("Three parts", [150, 75, 75]);
    await expectWidths("Less than 1", [226.5, 75.5]);
    await expectWidths("A zero", [151, 151]);
    await expectWidths("A tiny one", [298, 4]);
    await expectWidths("Half of max", [75, 75]);
    await expectWidths("Over max", [151, 151]);
    await expectWidths("Nothing", []);
    await expect(barOf("Nothing").getBoundingClientRect().height).toBe(8);

    const joinedMarks = marksOf(barOf("Half of max, joined"));
    await expect(
      joinedMarks.at(-1)!.getBoundingClientRect().right -
        joinedMarks[0]!.getBoundingClientRect().left,
    ).toBeCloseTo(152, 0);

    // Nothing to read one by one, so nothing to reach.
    await expect(canvas.queryByRole("grid")).toBeNull();
    await expect(barOf("Three parts")).not.toHaveAttribute("tabindex");
    await expect(barOf("Three parts").querySelector("[tabindex]")).toBeNull();
    // The hidden bar leaves its legend alone, in its colors.
    const list = canvas.getByRole("list");
    await expect(
      marksOf(list).map((key) => getComputedStyle(key).backgroundColor),
    ).toEqual(
      marksOf(list.previousElementSibling as HTMLElement).map(
        (mark) => getComputedStyle(mark).backgroundColor,
      ),
    );

    await userEvent.click(canvas.getByRole("button", { name: "Clean up" }));
    // The end of the bar moves, as the parts do.
    const end = marksOf(barOf("Cleaned storage")).at(-1)!;
    await expect(end.getBoundingClientRect().right).toBeLessThan(
      barOf("Cleaned storage").getBoundingClientRect().right - 20,
    );
    await waitFor(async () => {
      finishAnimations();
      await expectWidths("Cleaned storage", [225, 75]);
    });
  },
};

function queryPanel(): HTMLElement | null {
  return screen.queryByRole("tooltip", { hidden: true });
}

async function expectPanel(text: string): Promise<void> {
  await waitFor(() => expect(queryPanel()).toHaveTextContent(text));
  // One for the whole bar, whatever the parts crossed.
  await expect(screen.getAllByRole("tooltip", { hidden: true })).toHaveLength(
    1,
  );
}

async function expectNoPanel(): Promise<void> {
  await waitFor(() => expect(queryPanel()).toBeNull());
}

interface Coordinates {
  clientX: number;
  clientY: number;
}

function centerOf(element: HTMLElement): Coordinates {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { clientX: left + width / 2, clientY: top + height / 2 };
}

/**
 * The pointer events of a finger or a pen, alone: those of `userEvent` also move the
 * focus, which a browser takes here for the one of the keyboard.
 */
async function touch(
  target: HTMLElement,
  [start, ...moves]: [Coordinates, ...Coordinates[]],
  pointerType: "pen" | "touch" = "touch",
): Promise<void> {
  await fireEvent.pointerDown(target, { pointerType, ...start });
  for (const move of moves) {
    await fireEvent.pointerMove(target, { pointerType, ...move });
  }
  const end = moves.at(-1) ?? start;
  await fireEvent.pointerUp(target, { pointerType, ...end });
  await fireEvent.pointerLeave(target, { pointerType, ...end });
}

type StorageOrder = "given" | "morePhotos" | "reversed" | "withoutVideos";

function orderParts(order: StorageOrder): BreakdownPart[] {
  const parts = storageParts({ photos: 50, videos: 30, documents: 20 });
  switch (order) {
    case "morePhotos":
      return storageParts({ photos: 400, videos: 30, documents: 20 });
    case "reversed":
      return parts.toReversed();
    case "withoutVideos":
      return parts.filter(({ key }) => key !== "videos");
    case "given":
      return parts;
    // no default
  }
}

function ChangingVotes(): ReactNode {
  const [order, setOrder] = useState<StorageOrder>("given");
  return (
    <>
      <BreakdownBar
        withTooltips
        aria-label="100 GB in three types"
        parts={orderParts(order)}
      />
      <Button
        text="Add photos"
        onPress={() => {
          setOrder("morePhotos");
        }}
      />
      <Button
        text="Reverse"
        onPress={() => {
          setOrder("reversed");
        }}
      />
      <Button
        text="Delete the videos"
        onPress={() => {
          setOrder("withoutVideos");
        }}
      />
    </>
  );
}

export const BreakdownBarReadingTestsStory: ThisStory = {
  name: "BreakdownBar Reading Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Reading">
        <View className="h-[160px] justify-end">
          <ChangingVotes />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grid = canvas.getByRole("grid", { name: "100 GB in three types" });
    const getPart = (name: string): HTMLElement =>
      within(grid).getByRole("gridcell", { name });
    const photos = getPart("Photos, 50 GB");
    const videos = getPart("Videos, 30 GB");
    const documents = getPart("Documents, 20 GB");
    const markHeightOf = (part: HTMLElement): number => {
      finishAnimations();
      return marksOf(part)[0]!.getBoundingClientRect().height;
    };

    // One Tab stop, the arrows inside, without wrapping.
    await userEvent.tab();
    await expect(photos).toHaveFocus();
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}");
    await expect(photos).toHaveFocus();
    await expect(getComputedStyle(photos).outlineWidth).toBe("2px");
    await expectPanel("Photos, 50 GB");
    await userEvent.keyboard("{ArrowLeft}");
    await expect(photos).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(videos).toHaveFocus();
    await expectPanel("Videos, 30 GB");
    await userEvent.keyboard("{End}");
    await expect(documents).toHaveFocus();
    await expectPanel("Documents, 20 GB");

    // The part read grows, in a color that stays.
    await expect(markHeightOf(documents)).toBe(32);
    await expect(markHeightOf(photos)).toBe(24);
    await expect(getComputedStyle(marksOf(documents)[0]!).opacity).toBe("1");

    // Escape closes the panel, and an arrow opens it again, at an end too.
    await userEvent.keyboard("{Escape}");
    await expectNoPanel();
    await expect(documents).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expectPanel("Documents, 20 GB");
    await userEvent.keyboard("{Home}");
    await expect(photos).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");

    // Out, then back on the part last read.
    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Add photos" }),
    ).toHaveFocus();
    await expectNoPanel();
    await userEvent.tab({ shift: true });
    await expect(videos).toHaveFocus();

    // The stop follows its part when the data changes.
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
    await waitFor(() =>
      expect(within(grid).getAllByRole("gridcell")[0]).toBe(documents),
    );
    await expect(videos).toHaveAttribute("tabindex", "0");
    await expect(documents).toHaveAttribute("tabindex", "-1");

    // The mouse reads the nearest part, and the panel can be reached.
    await userEvent.pointer({ target: photos, coords: centerOf(photos) });
    await expectPanel("Photos, 50 GB");
    await userEvent.pointer({ target: documents, coords: centerOf(documents) });
    await expectPanel("Documents, 20 GB");
    await userEvent.hover(queryPanel()!);
    await new Promise((resolve) => {
      setTimeout(resolve, 200);
    });
    await expectPanel("Documents, 20 GB");
    await userEvent.unhover(queryPanel()!);
    await expectNoPanel();

    // Escape holds until the mouse reads another part.
    await userEvent.pointer({ target: photos, coords: centerOf(photos) });
    await expectPanel("Photos, 50 GB");
    await userEvent.keyboard("{Escape}");
    await expectNoPanel();
    const { clientX, clientY } = centerOf(photos);
    await userEvent.pointer({
      target: photos,
      coords: { clientX: clientX + 2, clientY },
    });
    await expect(queryPanel()).toBeNull();
    await userEvent.pointer({ target: videos, coords: centerOf(videos) });
    await expectPanel("Videos, 30 GB");
    // Or until it comes back, or presses.
    await userEvent.keyboard("{Escape}");
    await expectNoPanel();
    await userEvent.unhover(videos);
    await userEvent.pointer({ target: videos, coords: centerOf(videos) });
    await expectPanel("Videos, 30 GB");
    await userEvent.keyboard("{Escape}");
    await expectNoPanel();
    await fireEvent.pointerDown(videos, { pointerType: "mouse" });
    await userEvent.pointer({
      target: videos,
      coords: { ...centerOf(videos), clientY: clientY + 2 },
    });
    await expectPanel("Videos, 30 GB");
    // Escape from the panel does not keep the part closed on the next visit.
    await userEvent.hover(queryPanel()!);
    await userEvent.keyboard("{Escape}");
    await expectNoPanel();
    await userEvent.pointer({ target: videos, coords: centerOf(videos) });
    await expectPanel("Videos, 30 GB");
    await userEvent.unhover(videos);
    await expectNoPanel();
  },
};

export const BreakdownBarTouchTestsStory: ThisStory = {
  name: "BreakdownBar Touch Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Touch">
        <View className="h-[160px] justify-end">
          <ChangingVotes />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const photos = canvas.getByRole("gridcell", { name: "Photos, 50 GB" });
    const videos = canvas.getByRole("gridcell", { name: "Videos, 30 GB" });

    // A finger going down the page reads nothing.
    const overPhotos = centerOf(photos);
    await touch(photos, [
      overPhotos,
      { ...overPhotos, clientY: overPhotos.clientY + 40 },
    ]);
    await expect(queryPanel()).toBeNull();
    // Nor one the browser takes for its own gesture.
    await fireEvent.pointerDown(photos, {
      pointerType: "touch",
      ...overPhotos,
    });
    await fireEvent.pointerCancel(photos, { pointerType: "touch" });
    await fireEvent.pointerUp(photos, { pointerType: "touch", ...overPhotos });
    await expect(queryPanel()).toBeNull();

    // A tap reads the part under the finger.
    await touch(videos, [centerOf(videos)]);
    await expectPanel("Videos, 30 GB");
    const panel = queryPanel();
    // The next one moves the panel without closing it.
    await touch(photos, [overPhotos]);
    await expectPanel("Photos, 50 GB");
    await expect(queryPanel()).toBe(panel);

    // A slide follows the finger, whose events all go to where it landed.
    await touch(photos, [overPhotos, centerOf(videos)]);
    await expectPanel("Videos, 30 GB");

    await touch(canvasElement, [{ clientX: 0, clientY: 0 }]);
    await expectNoPanel();

    // So does the tap of a pen, whose panel stays once it has left.
    await touch(videos, [centerOf(videos)], "pen");
    await new Promise((resolve) => {
      setTimeout(resolve, 200);
    });
    await expectPanel("Videos, 30 GB");

    // A part that left the data is not read by itself when it comes back.
    canvas.getByRole("button", { name: "Delete the videos" }).click();
    await expectNoPanel();
    canvas.getByRole("button", { name: "Reverse" }).click();
    await canvas.findByRole("gridcell", { name: "Videos, 30 GB" });
    await expect(queryPanel()).toBeNull();
  },
};

export const BreakdownBarChangeTestsStory: ThisStory = {
  name: "BreakdownBar Change Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Changes while reading">
        <View className="h-[200px] justify-end">
          <ChangingVotes />
        </View>
      </Story.Section>
      <Story.Section title="Layout classes">
        <View className="w-[400px] flex-row gap-m">
          <BreakdownBar
            withTooltips
            aria-label="In a row"
            className="flex-1"
            parts={storageParts({ photos: 50, videos: 50 })}
          />
          <View className="size-[32px] bg-lowered" />
        </View>
        <View className="w-[352px]">
          <BreakdownBar
            withTooltips
            aria-label="With a height"
            className="h-[12px]"
            parts={storageParts({ photos: 50, videos: 50 })}
          />
          <Text>After the bar</Text>
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grid = canvas.getByRole("grid", { name: "100 GB in three types" });
    const getPart = (name: string): HTMLElement =>
      within(grid).getByRole("gridcell", { name });
    const tabStops = (): HTMLElement[] => [
      ...grid.querySelectorAll<HTMLElement>('[tabindex="0"]'),
    ];

    // The pointer does not take the Tab stop from the part that has the focus.
    const photos = getPart("Photos, 50 GB");
    const documents = getPart("Documents, 20 GB");
    await userEvent.tab();
    await userEvent.pointer({ target: documents, coords: centerOf(documents) });
    await expectPanel("Documents, 20 GB");
    await expect(tabStops()).toEqual([photos]);
    await userEvent.unhover(documents);
    await expectPanel("Photos, 50 GB");

    // The panel follows its part to the end of the move.
    await userEvent.keyboard("{ArrowRight}");
    await expectPanel("Videos, 30 GB");
    const videosBefore = getPart("Videos, 30 GB");
    const leftBefore = videosBefore.getBoundingClientRect().left;
    canvas.getByRole("button", { name: "Add photos" }).click();
    await waitFor(async () => {
      finishAnimations();
      const { left } = videosBefore.getBoundingClientRect();
      await expect(left).toBeGreaterThan(leftBefore + 20);
      // Lined up with the start of the part, or with its end near the edge.
      const { right } = videosBefore.getBoundingClientRect();
      const panelRect = queryPanel()!.getBoundingClientRect();
      await expect(
        Math.min(
          Math.abs(panelRect.left - left),
          Math.abs(panelRect.right - right),
        ),
      ).toBeLessThan(1);
    });

    // The focus stays in the bar when its part leaves the data.
    canvas.getByRole("button", { name: "Reverse" }).click();
    const videos = await within(grid).findByRole("gridcell", {
      name: "Videos, 30 GB",
    });
    await expect(videos).toHaveFocus();
    canvas.getByRole("button", { name: "Delete the videos" }).click();
    await waitFor(() => expect(getPart("Photos, 50 GB")).toHaveFocus());
    await expectPanel("Photos, 50 GB");

    // Closed by Escape, the panel does not come back with the focus.
    await userEvent.keyboard("{Escape}");
    await expectNoPanel();
    canvas.getByRole("button", { name: "Add photos" }).click();
    await waitFor(() => expect(getPart("Photos, 400 GB")).toHaveFocus());
    await userEvent.keyboard("{ArrowRight}{Escape}");
    await expect(getPart("Videos, 30 GB")).toHaveFocus();
    canvas.getByRole("button", { name: "Delete the videos" }).click();
    await waitFor(() => expect(getPart("Photos, 50 GB")).toHaveFocus());
    await expectNoPanel();

    for (const name of ["In a row", "With a height"]) {
      const { width, height } = canvas
        .getByRole("grid", { name })
        .getBoundingClientRect();
      await expect(width).toBe(352);
      await expect(height).toBe(32);
    }
    const next = canvas.getByText("After the bar").getBoundingClientRect();
    await expect(next.top).toBeGreaterThanOrEqual(
      canvas
        .getByRole("grid", { name: "With a height" })
        .getBoundingClientRect().bottom,
    );
  },
};

/** Ends with the panel open, so it is snapshotted. */
export const BreakdownBarReadingStory: ThisStory = {
  name: "BreakdownBar Reading",
  parameters: { reviewtools: { modes: ["light", "dark"] } },
  render: () => (
    <View className="h-[200px] justify-end p-l">
      <Box className="surface">
        <Votes
          aria-label="2 of 6 members cast half of the votes"
          counts={[30, 24, 20, 12, 5, 1]}
        />
      </Box>
    </View>
  ),
  play: async ({ canvasElement }) => {
    const part = within(canvasElement).getByRole("gridcell", {
      name: "Another member, 20 votes",
    });
    await userEvent.pointer({ target: part, coords: centerOf(part) });
    await expectPanel("Another member, 20 votes");
  },
};
