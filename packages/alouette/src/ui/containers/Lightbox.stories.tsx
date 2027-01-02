import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { Image } from "react-native";
import { Button } from "../actions/Button";
import { PressableBox } from "../actions/PressableBox";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { StoryGrid } from "../story-components/StoryGrid";
import { finishAnimations } from "../story-components/finishAnimations";
import { Lightbox, LightboxPanel, type LightboxProps } from "./Lightbox";
import { LightboxImage } from "./LightboxImage";

type ThisStory = StoryObj<typeof Lightbox>;

export default {
  title: "alouette/Containers/Lightbox",
  component: Lightbox,
  parameters: {
    componentSubtitle:
      "One image, or a few to step through, over the whole screen. Dismissible via the close button, a press beside the image, Escape, or Android back.",
  },
  argTypes: {
    visible: { control: false },
    children: { control: false },
    index: { control: false },
    defaultIndex: { control: "number" },
    "aria-label": { control: "text" },
  },
} satisfies Meta<typeof Lightbox>;

// Inlined, so the stories read nothing from the network.
function svgUri(width: number, height: number, content: string): string {
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${content}</svg>`,
  )}`;
}

function lakeUri(): string {
  return svgUri(
    1600,
    1000,
    '<rect width="1600" height="1000" fill="#F4B183"/><circle cx="1130" cy="430" r="110" fill="#FFE9C7"/><path d="M0 620 380 300 700 600 980 380 1600 640V1000H0Z" fill="#7A5C7E"/><path d="M0 680H1600V1000H0Z" fill="#3D5A80"/><path d="M980 720H1280M1030 780H1230M1080 840H1180" stroke="#FFE9C7" stroke-width="14" stroke-linecap="round"/>',
  );
}

function lighthouseUri(): string {
  return svgUri(
    900,
    1400,
    '<rect width="900" height="1400" fill="#8FC1E3"/><path d="M0 1100Q450 950 900 1100V1400H0Z" fill="#4F772D"/><path d="M370 400H530L580 1080H320Z" fill="#FFF8F0"/><path d="M358 560H542L555 730H345ZM332 900H568L580 1080H320Z" fill="#C8553D"/><rect x="380" y="300" width="140" height="100" fill="#FFD166"/><path d="M350 300 450 210 550 300Z" fill="#C8553D"/>',
  );
}

function plainUri(color: string): string {
  return svgUri(1200, 800, `<rect width="1200" height="800" fill="${color}"/>`);
}

function iconUri(): string {
  return svgUri(
    48,
    48,
    '<rect width="48" height="48" rx="10" fill="#EE6C4D"/><circle cx="24" cy="24" r="11" fill="#FFF8F0"/>',
  );
}

function LakeImage(): ReactNode {
  return (
    <LightboxImage
      source={{ uri: lakeUri() }}
      alt="A lake under an orange sky"
      caption="The lake at dusk, from the north shore"
    />
  );
}

function LighthouseImage(): ReactNode {
  return (
    <LightboxImage
      source={{ uri: lighthouseUri() }}
      alt="A red and white lighthouse"
      caption="The lighthouse, repainted in spring"
    />
  );
}

function BrokenImage(): ReactNode {
  return (
    <LightboxImage
      source={{ uri: "data:image/png;base64,broken" }}
      alt="The harbor at noon"
    />
  );
}

interface LightboxDemoProps extends Omit<LightboxProps, "onClose" | "visible"> {
  triggerLabel?: string;
}

function LightboxDemo({
  triggerLabel = "View photo",
  ...props
}: LightboxDemoProps): ReactNode {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button
        text={triggerLabel}
        onPress={() => {
          setVisible(true);
        }}
      />
      <Lightbox
        {...props}
        visible={visible}
        onClose={() => {
          setVisible(false);
        }}
      />
    </>
  );
}

export const PreviewLightboxStory: ThisStory = {
  name: "Lightbox Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    "aria-label": "Trip photos",
    defaultIndex: 0,
  },
  render: (args) => (
    <LightboxDemo {...args}>
      <LakeImage />
      <LighthouseImage />
      <BrokenImage />
    </LightboxDemo>
  ),
};

interface FlowPanelProps {
  label: string;
  defaultIndex?: number;
  positionLabel?: LightboxProps["positionLabel"];
  children: ReactNode;
}

/** The panel takes its size from its frame: the screen, in an open `Lightbox`. */
function FlowPanel({
  label,
  defaultIndex = 0,
  positionLabel,
  children,
}: FlowPanelProps): ReactNode {
  const [index, setIndex] = useState(defaultIndex);
  return (
    <View className="h-[440px] md:pr-m">
      <LightboxPanel
        aria-label={label}
        index={index}
        positionLabel={positionLabel}
        onIndexChange={setIndex}
        onClose={fn()}
      >
        {children}
      </LightboxPanel>
    </View>
  );
}

// The panels render in flow rather than through an open `Lightbox`, whose
// portal a snapshot never captures.
export const LightboxVariantsStory: ThisStory = {
  name: "Lightbox Variants",
  render: () => (
    <Story>
      <Story.Section title="Single image">
        <StoryGrid.Row breakpoint="medium">
          <StoryGrid.Col title="no caption">
            <FlowPanel label="Lake">
              <LightboxImage
                source={{ uri: lakeUri() }}
                alt="A lake under an orange sky"
              />
            </FlowPanel>
          </StoryGrid.Col>
          <StoryGrid.Col title="caption">
            <FlowPanel label="Lake with a caption">
              <LakeImage />
            </FlowPanel>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Several images">
        <StoryGrid.Row breakpoint="medium">
          <StoryGrid.Col title="first">
            <FlowPanel label="First photo">
              <LakeImage />
              <LighthouseImage />
              <LakeImage />
            </FlowPanel>
          </StoryGrid.Col>
          <StoryGrid.Col title="between">
            <FlowPanel label="Second photo" defaultIndex={1}>
              <LakeImage />
              <LighthouseImage />
              <LakeImage />
            </FlowPanel>
          </StoryGrid.Col>
          <StoryGrid.Col title="last">
            <FlowPanel label="Last photo" defaultIndex={2}>
              <LakeImage />
              <LighthouseImage />
              <LakeImage />
            </FlowPanel>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Image grounds">
        <StoryGrid.Row breakpoint="medium">
          <StoryGrid.Col title="white">
            <FlowPanel label="White images">
              <LightboxImage
                source={{ uri: plainUri("#FFFFFF") }}
                alt="A blank white page"
                caption="A scanned page"
              />
              <LakeImage />
            </FlowPanel>
          </StoryGrid.Col>
          <StoryGrid.Col title="black">
            <FlowPanel label="Black images">
              <LightboxImage
                source={{ uri: plainUri("#000000") }}
                alt="A night sky"
                caption="A night without a moon"
              />
              <LakeImage />
            </FlowPanel>
          </StoryGrid.Col>
          <StoryGrid.Col title="smaller than the stage">
            <FlowPanel label="Small images">
              <LightboxImage
                source={{ uri: iconUri() }}
                alt="An orange app icon"
                caption="Never upscaled"
              />
              <LakeImage />
            </FlowPanel>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Loading and failed">
        <StoryGrid.Row breakpoint="medium">
          <StoryGrid.Col title="loading">
            <FlowPanel label="Loading images">
              {/* Without a `uri`, nothing ever arrives. */}
              <LightboxImage
                source={{ uri: undefined }}
                alt="The harbor at noon"
                caption="The harbor at noon"
              />
              <LakeImage />
            </FlowPanel>
          </StoryGrid.Col>
          <StoryGrid.Col title="failed">
            <FlowPanel label="Failed images">
              <BrokenImage />
              <LakeImage />
            </FlowPanel>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>

      <Story.Section title="Narrow, long texts">
        <StoryGrid.Row flexWrap breakpoint="medium">
          <View className="w-[320px]">
            <FlowPanel
              label="Narrow photos"
              positionLabel={(position, count) =>
                `Photo ${position} of ${count} of the wetlands survey`
              }
            >
              <LightboxImage
                source={{ uri: lakeUri() }}
                alt="A lake under an orange sky"
                caption="The lake at dusk, from the north shore, where the survey of the wetlands starts every spring before the birds come back from the south"
              />
              <LakeImage />
            </FlowPanel>
          </View>
          <View className="w-[320px]">
            <FlowPanel label="Narrow failed photos">
              <LightboxImage
                source={{ uri: "data:image/png;base64,broken" }}
                alt="The harbor at noon, with the fishing boats back from the open sea and the market on the quay"
                failedLabel="This photo is no longer available, ask its author for it"
              />
              <LakeImage />
            </FlowPanel>
          </View>
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
};

interface ThumbnailProps {
  uri: string;
  label: string;
  onPress: () => void;
}

function Thumbnail({ uri, label, onPress }: ThumbnailProps): ReactNode {
  return (
    <PressableBox
      withFocusVisibleOutline
      className="size-[120px]"
      aria-label={label}
      onPress={onPress}
    >
      <Image source={{ uri }} className="size-full" />
    </PressableBox>
  );
}

interface GalleryProps {
  onIndexChange?: (index: number) => void;
}

function Gallery({ onIndexChange }: GalleryProps): ReactNode {
  const [openIndex, setOpenIndex] = useState<number>();
  return (
    <>
      <View className="flex-row flex-wrap gap-xs">
        <Thumbnail
          uri={lakeUri()}
          label="View the lake"
          onPress={() => {
            setOpenIndex(0);
          }}
        />
        <Thumbnail
          uri={lighthouseUri()}
          label="View the lighthouse"
          onPress={() => {
            setOpenIndex(1);
          }}
        />
        <Thumbnail
          uri={plainUri("#FFFFFF")}
          label="View the page"
          onPress={() => {
            setOpenIndex(2);
          }}
        />
      </View>
      <Lightbox
        aria-label="Trip photos"
        visible={openIndex !== undefined}
        index={openIndex}
        onIndexChange={(index) => {
          setOpenIndex(index);
          onIndexChange?.(index);
        }}
        onClose={() => {
          setOpenIndex(undefined);
        }}
      >
        <LakeImage />
        <LighthouseImage />
        <LightboxImage
          source={{ uri: plainUri("#FFFFFF") }}
          alt="A blank white page"
        />
      </Lightbox>
    </>
  );
}

/**
 * Opens the lightbox and waits until react-native-web has faded it in and made
 * it active: only then does it trap the focus, which leaves the trigger, and
 * listen to Escape.
 */
async function openLightbox(trigger: HTMLElement): Promise<HTMLElement> {
  await userEvent.click(trigger);
  await waitFor(async () => {
    await expect(trigger).not.toHaveFocus();
  });
  return screen.getByRole("dialog");
}

async function expectLightboxClosed(): Promise<void> {
  await waitFor(async () => {
    await expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
}

/** The picture, once it has arrived and taken its size. */
async function findPicture(
  dialog: HTMLElement,
  name: string,
): Promise<HTMLElement> {
  const picture = await within(dialog).findByRole("img", { name });
  await waitFor(async () => {
    await expect(getComputedStyle(picture).opacity).not.toBe("0");
  });
  finishAnimations();
  return picture;
}

export const LightboxGalleryStory: ThisStory = {
  name: "Lightbox Gallery Open",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Opened from a grid of thumbnails">
        <Gallery />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", {
        name: "View the lighthouse",
      }),
    );
    const dialog = await screen.findByRole("dialog", { name: "Trip photos" });
    await findPicture(dialog, "A red and white lighthouse");
  },
};

const changeIndex = fn();

export const LightboxGalleryTests: ThisStory = {
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Gallery">
        <Gallery onIndexChange={changeIndex} />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    changeIndex.mockClear();
    const canvas = within(canvasElement);
    const root = canvasElement.ownerDocument.documentElement;
    const thumbnail = canvas.getByRole("button", { name: "View the lake" });
    const dialog = await openLightbox(thumbnail);
    const previous = within(dialog).getByRole("button", {
      name: "Previous image",
    });
    const next = within(dialog).getByRole("button", { name: "Next image" });

    await step("one named dialog, on the pressed thumbnail", async () => {
      await expect(dialog).toHaveAttribute("aria-modal", "true");
      await expect(dialog).toHaveAccessibleName("Trip photos");
      const close = within(dialog).getByRole("button", { name: "Close" });
      await expect(close).toHaveFocus();
      await expect(close.getBoundingClientRect().height).toBe(44);
      await expect(getComputedStyle(root).overflow).toBe("hidden");
      await findPicture(dialog, "A lake under an orange sky");
      await expect(within(dialog).getAllByRole("img")).toHaveLength(1);
      await expect(within(dialog).getByText("1 of 3")).toBeVisible();
      await expect(previous).toBeDisabled();
      await expect(next).toBeEnabled();
    });

    await step("the arrow keys step and stop at the ends", async () => {
      await userEvent.keyboard("{ArrowLeft}");
      await expect(changeIndex).not.toHaveBeenCalled();
      await userEvent.keyboard("{ArrowRight}");
      await expect(within(dialog).getByText("2 of 3")).toBeVisible();
      await findPicture(dialog, "A red and white lighthouse");
      await expect(within(dialog).getAllByRole("img")).toHaveLength(1);
      await expect(previous).toBeEnabled();
      await userEvent.keyboard("{ArrowRight}{ArrowRight}");
      await expect(within(dialog).getByText("3 of 3")).toBeVisible();
      await expect(next).toBeDisabled();
      await expect(changeIndex.mock.calls).toEqual([[1], [2]]);
    });

    await step("the buttons step, and keep the focus at an end", async () => {
      await userEvent.click(previous);
      await expect(within(dialog).getByText("2 of 3")).toBeVisible();
      await expect(previous).toHaveFocus();
      await userEvent.click(previous);
      await expect(within(dialog).getByText("1 of 3")).toBeVisible();
      await expect(previous).toBeDisabled();
      await expect(next).toHaveFocus();
    });

    await step("Tab stays in the dialog", async () => {
      await userEvent.tab();
      await expect(dialog.contains(document.activeElement)).toBe(true);
    });

    await step(
      "Escape closes it, the focus back on the thumbnail",
      async () => {
        await userEvent.keyboard("{Escape}");
        await expectLightboxClosed();
        await waitFor(async () => {
          await expect(thumbnail).toHaveFocus();
        });
        await expect(getComputedStyle(root).overflow).not.toBe("hidden");
      },
    );

    await step("the arrow keys are the page's again", async () => {
      changeIndex.mockClear();
      await userEvent.keyboard("{ArrowRight}");
      await expect(changeIndex).not.toHaveBeenCalled();
    });
  },
};

export const LightboxImageTests: ThisStory = {
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Uncontrolled">
        <LightboxDemo
          aria-label="Photos"
          triggerLabel="View photos"
          defaultIndex={1}
        >
          <LakeImage />
          <LightboxImage source={{ uri: iconUri() }} alt="An app icon" />
          <BrokenImage />
        </LightboxDemo>
        <LightboxDemo aria-label="Lake" triggerLabel="View the lake">
          <LakeImage />
        </LightboxDemo>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("a small image keeps its size, centered", async () => {
      const dialog = await openLightbox(
        canvas.getByRole("button", { name: "View photos" }),
      );
      const picture = await findPicture(dialog, "An app icon");
      const { left, width, height } = picture.getBoundingClientRect();
      const stage = dialog.getBoundingClientRect();
      await expect([width, height]).toEqual([48, 48]);
      await expect(left + width / 2).toBeCloseTo(
        stage.left + stage.width / 2,
        0,
      );
    });

    await step("a failed image says so, with its alt text", async () => {
      const dialog = screen.getByRole("dialog");
      await userEvent.keyboard("{ArrowRight}");
      const failure = await within(dialog).findByText(
        "The image could not be loaded",
      );
      // The page fades in.
      await waitFor(async () => {
        await expect(failure).toBeVisible();
      });
      await expect(
        within(dialog).getByText("The harbor at noon"),
      ).toBeVisible();
      await expect(within(dialog).queryByRole("img")).not.toBeInTheDocument();
    });

    await step("it opens again on its default image", async () => {
      await userEvent.click(screen.getByRole("button", { name: "Close" }));
      await expectLightboxClosed();
      const dialog = await openLightbox(
        canvas.getByRole("button", { name: "View photos" }),
      );
      await expect(within(dialog).getByText("2 of 3")).toBeVisible();
      await userEvent.keyboard("{Escape}");
      await expectLightboxClosed();
    });

    await step("a large image is shown whole, over its caption", async () => {
      const dialog = await openLightbox(
        canvas.getByRole("button", { name: "View the lake" }),
      );
      await expect(within(dialog).queryByText(/ of /)).not.toBeInTheDocument();
      const picture = await findPicture(dialog, "A lake under an orange sky");
      const { top, bottom, left, right, width, height } =
        picture.getBoundingClientRect();
      const stage = dialog.getBoundingClientRect();
      await expect(width / height).toBeCloseTo(1.6, 1);
      await expect(top).toBeGreaterThanOrEqual(stage.top);
      await expect(left).toBeGreaterThanOrEqual(stage.left);
      await expect(right).toBeLessThanOrEqual(stage.right);
      const caption = within(dialog).getByText(
        "The lake at dusk, from the north shore",
      );
      await expect(caption.getBoundingClientRect().top).toBeGreaterThan(bottom);
    });

    await step("a press on the image keeps it, one beside closes", async () => {
      const dialog = screen.getByRole("dialog");
      const picture = within(dialog).getByRole("img", {
        name: "A lake under an orange sky",
      });
      const { left, top, width } = picture.getBoundingClientRect();
      const pressAt = async (x: number, y: number): Promise<void> => {
        const target = canvasElement.ownerDocument.elementFromPoint(x, y);
        if (!(target instanceof HTMLElement)) {
          throw new TypeError(`No element at ${x}, ${y}`);
        }
        await userEvent.click(target);
      };
      await pressAt(left + width / 2, top + 10);
      await expect(screen.getByRole("dialog")).toBe(dialog);
      const stage = dialog.getBoundingClientRect();
      const isBesideSideways = left - stage.left > 2;
      await pressAt(
        isBesideSideways ? stage.left + 1 : stage.left + stage.width / 2,
        isBesideSideways ? top + 10 : top - 4,
      );
      await expectLightboxClosed();
    });
  },
};
