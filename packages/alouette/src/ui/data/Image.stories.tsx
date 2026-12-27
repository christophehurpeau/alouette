import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { HouseRegularIcon } from "alouette-icons/phosphor-icons/House";
import { type ReactNode, useState } from "react";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { Image } from "./Image";

type ThisStory = StoryObj<typeof Image>;

// Inlined, so the stories read nothing from the network.
function landscapeUri(sky: string, hills: string): string {
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320" width="480" height="320"><rect width="480" height="320" fill="${sky}"/><circle cx="350" cy="90" r="36" fill="#fff4d6"/><path d="M0 220 120 120 230 220 310 160 480 270V320H0Z" fill="${hills}"/><path d="M0 270Q160 210 480 290V320H0Z" fill="#1d3b36"/></svg>`,
  )}`;
}

// Never settles, see `beforeEach`.
function pendingUri(): string {
  return `${landscapeUri("#7fb4d6", "#3f6f73")}#pending`;
}

function isPending(target: EventTarget | null): boolean {
  return target instanceof HTMLImageElement && target.src.endsWith("#pending");
}

// An inlined picture is ready at once: a `#pending` one hides it from React.
function holdPendingImages(): (() => void) | undefined {
  if (typeof HTMLImageElement === "undefined") return undefined;
  const complete = Object.getOwnPropertyDescriptor(
    HTMLImageElement.prototype,
    "complete",
  );
  if (!complete) return undefined;
  Object.defineProperty(HTMLImageElement.prototype, "complete", {
    configurable: true,
    get(this: HTMLImageElement) {
      return !isPending(this) && Boolean(complete.get?.call(this));
    },
  });
  const stopLoad = (event: Event): void => {
    if (isPending(event.target)) event.stopImmediatePropagation();
  };
  document.addEventListener("load", stopLoad, true);
  return () => {
    Object.defineProperty(HTMLImageElement.prototype, "complete", complete);
    document.removeEventListener("load", stopLoad, true);
  };
}

export default {
  title: "alouette/Data/Image",
  component: Image,
  beforeEach: holdPendingImages,
  parameters: {
    componentSubtitle:
      "A picture of the content that holds its place while it loads, and says so when it fails.",
    docs: {
      description: {
        component: `### Usage
~~~tsx
<Image
  source={product.photoUrl}
  alt="Walnut desk, seen from the front"
  aspectRatio={4 / 3}
  className="w-full rounded-sm"
/>
~~~

- The box is sized by \`aspectRatio\` or by \`w-*\` / \`h-*\` / \`aspect-*\` classes, never by the picture: nothing moves when it arrives
- \`alt=""\` marks a decorative picture, hidden from assistive tech
- \`priority\` is for a picture in view as the page opens: the others load as they come near the viewport`,
      },
    },
  },
  argTypes: {
    source: { control: "text" },
    alt: { control: "text" },
    aspectRatio: { control: "number" },
    fit: {
      control: "inline-radio",
      options: ["cover", "contain"],
      table: { defaultValue: { summary: "cover" } },
    },
    priority: {
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    fallback: { control: false },
    className: { control: "text" },
  },
} satisfies Meta<typeof Image>;

export const PreviewImageStory: ThisStory = {
  name: "Image Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    source: landscapeUri("#7fb4d6", "#3f6f73"),
    alt: "Hills under a clear sky",
    aspectRatio: 3 / 2,
    className: "w-[320px] rounded-sm",
  },
  render: (args) => <Image {...args} />,
};

interface CaptionedProps {
  caption: string;
  children: ReactNode;
}

function Captioned({ caption, children }: CaptionedProps): ReactNode {
  return (
    <View className="gap-xs">
      {children}
      <Text className="text-sm text-muted">{caption}</Text>
    </View>
  );
}

interface PlaceCardProps {
  name: string;
  region: string;
  photo: string | null;
}

function PlaceCard({ name, region, photo }: PlaceCardProps): ReactNode {
  return (
    <Box className="surface w-[240px] p-0">
      <Image source={photo} alt={`View of ${name}`} aspectRatio={3 / 2} />
      <View className="p-m">
        <Text className="font-body-bold">{name}</Text>
        <Text className="text-sm text-muted">{region}</Text>
      </View>
    </Box>
  );
}

function HouseFallback(): ReactNode {
  return (
    <View className="size-full flex-center bg-lowered">
      <Icon icon={<HouseRegularIcon />} size={48} className="text-accent" />
    </View>
  );
}

export const VariantsImageStory: ThisStory = {
  name: "Image Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="States">
        <View className="flex-row flex-wrap gap-m">
          <Captioned caption="Loaded">
            <Image
              source={landscapeUri("#7fb4d6", "#3f6f73")}
              alt="Hills under a clear sky"
              aspectRatio={3 / 2}
              className="w-[210px] rounded-sm"
            />
          </Captioned>
          <Captioned caption="Loading">
            <Image
              source={pendingUri()}
              alt="Hills, still loading"
              aspectRatio={3 / 2}
              className="w-[210px] rounded-sm"
            />
          </Captioned>
          <Captioned caption="Failed">
            <Image
              source="data:image/png;base64,broken"
              alt="Hills that cannot be loaded"
              aspectRatio={3 / 2}
              className="w-[210px] rounded-sm"
            />
          </Captioned>
          <Captioned caption="No source, custom fallback">
            <Image
              source={null}
              alt="House without a photo"
              aspectRatio={3 / 2}
              fallback={<HouseFallback />}
              className="w-[210px] rounded-sm"
            />
          </Captioned>
        </View>
      </Story.Section>

      <Story.Section withSurface title="Fit">
        <View className="flex-row flex-wrap gap-m">
          <Captioned caption="cover (default)">
            <Image
              source={landscapeUri("#e8a87c", "#8a4f5d")}
              alt="Hills at sunset, cropped to a square"
              className="size-[210px] rounded-sm"
            />
          </Captioned>
          <Captioned caption="contain, on a ground of its own">
            <Image
              source={landscapeUri("#e8a87c", "#8a4f5d")}
              alt="Hills at sunset, whole"
              fit="contain"
              className="size-[210px] rounded-sm bg-lowered"
            />
          </Captioned>
        </View>
      </Story.Section>

      <Story.Section withSurface title="Ratio and radius">
        <View className="flex-row flex-wrap items-start gap-m">
          <Captioned caption="16 / 9">
            <Image
              source={landscapeUri("#7fb4d6", "#3f6f73")}
              alt="Hills in a wide frame"
              aspectRatio={16 / 9}
              className="w-[210px]"
            />
          </Captioned>
          <Captioned caption="1">
            <Image
              source={landscapeUri("#7fb4d6", "#3f6f73")}
              alt="Hills in a square frame"
              aspectRatio={1}
              className="w-[160px] rounded-xs"
            />
          </Captioned>
          <Captioned caption="aspect-[3/4] class">
            <Image
              source={landscapeUri("#7fb4d6", "#3f6f73")}
              alt="Hills in a tall frame"
              className="aspect-[3/4] w-[160px] rounded-md"
            />
          </Captioned>
        </View>
      </Story.Section>

      <Story.Section title="Grid of cards">
        <View className="flex-row flex-wrap gap-m">
          <PlaceCard
            name="Vallon Clair"
            region="Jura"
            photo={landscapeUri("#7fb4d6", "#3f6f73")}
          />
          <PlaceCard
            name="Hautes Terres"
            region="Cantal"
            photo={landscapeUri("#e8a87c", "#8a4f5d")}
          />
          <PlaceCard name="Combe Noire" region="Vercors" photo={null} />
        </View>
      </Story.Section>
    </Story>
  ),
  // Snapshotted once every picture but the pending ones has faded in, the lazy
  // ones below the viewport included.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const pictures = canvas
      .getAllByRole("img")
      .filter((image) => image.tagName === "IMG" && !isPending(image));
    for (const picture of pictures) {
      picture.scrollIntoView();
      await waitFor(async () => {
        // Replaced by the fallback, or alone in its box.
        await expect(picture.parentElement?.childElementCount ?? 1).toBe(1);
      });
    }
    canvas.getAllByRole("img")[0]?.scrollIntoView({ block: "end" });

    await expect(
      canvas.getAllByRole("img", { name: "Hills that cannot be loaded" }),
    ).toHaveLength(2);
  },
};

function ChangingImage(): ReactNode {
  const [source, setSource] = useState<string | null>(pendingUri());
  const [loadCount, setLoadCount] = useState(0);
  return (
    <View className="gap-m">
      <Image
        source={source}
        alt="Changing hills"
        aspectRatio={3 / 2}
        className="w-[300px]"
      />
      <View className="flex-row flex-wrap gap-xs">
        <Button
          text="Load"
          onPress={() => {
            // Another picture each time: one in cache shows without a fade.
            setSource(
              landscapeUri(`hsl(${200 + loadCount * 40} 50% 67%)`, "#3f6f73"),
            );
            setLoadCount(loadCount + 1);
          }}
        />
        <Button
          text="Break"
          onPress={() => {
            setSource("data:image/png;base64,broken");
          }}
        />
        <Button
          text="Reload"
          onPress={() => {
            setSource(pendingUri());
          }}
        />
        <Button
          text="Remove"
          onPress={() => {
            setSource(null);
          }}
        />
      </View>
    </View>
  );
}

export const TestsImageStory: ThisStory = {
  name: "Image Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Changing source">
        <ChangingImage />
      </Story.Section>
      <Story.Section title="Alt">
        <View role="group" aria-label="Decorative">
          <Image source={pendingUri()} alt="" className="size-[100px]" />
          <Image source={null} alt="" className="size-[100px]" />
          <Image
            source={null}
            alt=""
            fallback={<Text>Nothing here</Text>}
            className="size-[100px]"
          />
        </View>
        <Image
          source={null}
          alt="Missing hills"
          fallback={<Text>No photo yet</Text>}
          className="size-[100px]"
        />
      </Story.Section>
      <Story.Section title="Priority">
        <Image
          priority
          source={pendingUri()}
          alt="Hills in view"
          className="size-[100px]"
        />
        <Image
          source={{
            uri: landscapeUri("#7fb4d6", "#3f6f73"),
            width: 480,
            height: 320,
          }}
          alt="Hills of the app"
          className="size-[100px]"
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const changing = (): HTMLElement =>
      canvas.getByRole("img", { name: "Changing hills" });
    const cover = (selector: string): Element | null | undefined =>
      changing().parentElement?.querySelector(selector);
    const press = async (name: string): Promise<void> => {
      await userEvent.click(canvas.getByRole("button", { name }));
    };
    const expectSameBox = async (): Promise<void> => {
      const { width, height } = changing().getBoundingClientRect();
      await expect(width).toBe(300);
      await expect(height).toBe(200);
    };

    // Loading: a real <img>, transparent under the skeleton, already named.
    await expect(changing().tagName).toBe("IMG");
    await expect(changing()).toHaveAttribute("loading", "lazy");
    await expect(changing()).toHaveAttribute("decoding", "async");
    await expect(getComputedStyle(changing()).opacity).toBe("0");
    await expect(cover(".skeleton")).toBeTruthy();
    await expectSameBox();

    // Loaded: the skeleton goes, the box stays.
    await press("Load");
    await waitFor(async () => {
      await expect(getComputedStyle(changing()).opacity).toBe("1");
      await expect(cover(".skeleton")).toBe(null);
      await expect(cover(".animate-fade-out")).toBe(null);
    });
    await expect(changing().tagName).toBe("IMG");
    await expectSameBox();

    // Another source starts over.
    await press("Reload");
    await expect(cover(".skeleton")).toBeTruthy();
    await expectSameBox();

    // Failed: the fallback, under the same name and in the same box.
    await press("Break");
    await waitFor(async () => {
      await expect(changing().querySelector("svg")).not.toBe(null);
    });
    await expect(changing().tagName).not.toBe("IMG");
    await expectSameBox();

    // Recovers, then loses its source.
    await press("Load");
    await waitFor(async () => {
      await expect(changing().tagName).toBe("IMG");
      await expect(getComputedStyle(changing()).opacity).toBe("1");
    });
    await press("Remove");
    await expect(changing().querySelector("svg")).not.toBe(null);
    await expectSameBox();

    // Decorative in every state: nothing is exposed, not even the fallback.
    const decorative = within(
      canvas.getByRole("group", { name: "Decorative" }),
    );
    await expect(decorative.queryByRole("img")).toBe(null);
    await expect(
      decorative.getByText("Nothing here").closest("[aria-hidden=true]"),
    ).not.toBe(null);

    await expect(
      canvas.getByRole("img", { name: "Missing hills" }),
    ).toHaveTextContent("No photo yet");

    // A priority picture is never hidden: it paints over its skeleton.
    const inView = canvas.getByRole("img", { name: "Hills in view" });
    await expect(inView).toHaveAttribute("loading", "eager");
    await expect(getComputedStyle(inView).opacity).toBe("1");
    await expect(
      inView.previousElementSibling?.classList.contains("skeleton"),
    ).toBe(true);

    await waitFor(async () => {
      await expect(
        getComputedStyle(canvas.getByRole("img", { name: "Hills of the app" }))
          .opacity,
      ).toBe("1");
    });
  },
};
