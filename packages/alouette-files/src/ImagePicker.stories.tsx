import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AccentScope,
  Box,
  DensityScope,
  Story,
  StoryGrid,
  View,
} from "alouette";
import type { ReactNode } from "react";
import { ImagePicker, type ImagePickerProps } from "./ImagePicker";
import type { PickedFile } from "./pickedFile";
import { dragFiles, textFile } from "./storyFiles";

type ThisStory = StoryObj<typeof ImagePicker>;

function storedImage(name: string, color: string): PickedFile {
  return {
    id: name,
    name,
    uri: `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="${color}"/><path d="M0 3 1.5 1 3 3zM2 3l1-1.2L4 3z" fill="#ffffff88"/></svg>`,
    )}`,
  };
}

function ImagePickerCol({
  title,
  ...props
}: ImagePickerProps & { title: string }): ReactNode {
  return (
    <StoryGrid.Col title={title}>
      <View className="w-[320px]">
        <ImagePicker aria-label="Photos" {...props} />
      </View>
    </StoryGrid.Col>
  );
}

export default {
  title: "alouette-files/ImagePicker",
  component: ImagePicker,
  parameters: {
    componentSubtitle:
      "Images from the photo library or dropped on web, shown as thumbnails.",
  },
  argTypes: {
    maxFiles: { control: "number" },
    maxSizeBytes: { control: "number" },
    disabled: { control: "boolean" },
    invalid: { control: "boolean" },
  },
} satisfies Meta<typeof ImagePicker>;

export const ImagePickerPreviewStory: ThisStory = {
  name: "ImagePicker Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { "aria-label": "Photos" },
  render: (args) => <ImagePicker {...args} />,
};

export const ImagePickerVariantsStory: ThisStory = {
  name: "ImagePicker Variants",
  render: () => (
    <Story>
      <Story.Section title="Several images">
        <StoryGrid.Row flexWrap>
          <ImagePickerCol title="empty" />
          <ImagePickerCol
            title="images"
            defaultValue={[
              storedImage("sea.jpg", "#2f7fb5"),
              storedImage("dune.jpg", "#c98a3b"),
              storedImage("forest.jpg", "#2f7d4f"),
            ]}
          />
          <ImagePickerCol
            title="maxFiles reached"
            maxFiles={2}
            defaultValue={[
              storedImage("sea.jpg", "#2f7fb5"),
              storedImage("dune.jpg", "#c98a3b"),
            ]}
          />
          <ImagePickerCol
            title="unreadable image"
            defaultValue={[
              { id: "broken", name: "broken.jpg", uri: "data:image/png,none" },
            ]}
          />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="One image">
        <StoryGrid.Row flexWrap>
          <ImagePickerCol title="empty" maxFiles={1} />
          <ImagePickerCol
            title="an image"
            maxFiles={1}
            defaultValue={[storedImage("sea.jpg", "#2f7fb5")]}
          />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="States">
        <StoryGrid.Row flexWrap>
          <ImagePickerCol disabled title="disabled" />
          <ImagePickerCol
            disabled
            title="disabled, an image"
            defaultValue={[storedImage("sea.jpg", "#2f7fb5")]}
          />
          <ImagePickerCol invalid title="invalid" />
          <ImagePickerCol
            invalid
            title="invalid, an image"
            defaultValue={[storedImage("sea.jpg", "#2f7fb5")]}
          />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Accent, surface and density">
        <StoryGrid.Row flexWrap>
          <ImagePickerCol
            title="accent"
            accent="brand"
            defaultValue={[storedImage("sea.jpg", "#2f7fb5")]}
          />
          <StoryGrid.Col title="on a surface, inherited accent">
            <AccentScope accent="info">
              <Box className="surface w-[320px]">
                <ImagePicker
                  aria-label="Photos"
                  defaultValue={[storedImage("sea.jpg", "#2f7fb5")]}
                />
              </Box>
            </AccentScope>
          </StoryGrid.Col>
          <StoryGrid.Col title="compact">
            <DensityScope density="compact">
              <View className="w-[320px]">
                <ImagePicker
                  aria-label="Photos"
                  defaultValue={[storedImage("sea.jpg", "#2f7fb5")]}
                />
              </View>
            </DensityScope>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
    </Story>
  ),
};

export const ImagePickerTestsStory: ThisStory = {
  name: "ImagePicker Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onValueChange: fn() },
  render: ({ onValueChange }) => (
    <Story noDarkMode>
      <ImagePicker
        aria-label="Photos"
        defaultValue={[storedImage("sea.jpg", "#2f7fb5")]}
        onValueChange={onValueChange}
      />
    </Story>
  ),
  play: async ({ canvasElement, args }) => {
    const field = within(
      within(canvasElement).getByRole("group", { name: "Photos" }),
    );
    const zone = field.getByRole("button", { name: /^Choose images/ });
    const input =
      canvasElement.querySelector<HTMLInputElement>('input[type="file"]')!;
    await expect(input.accept).toBe("image/*");

    // An image just picked is shown from the file, beside the stored one.
    const dot = new File(
      [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><rect width="1" height="1"/></svg>',
      ],
      "dot.svg",
      { type: "image/svg+xml" },
    );
    await userEvent.upload(input, dot);
    const tile = await field.findByRole("listitem", { name: "dot.svg" });
    await waitFor(async () => {
      await expect(tile.querySelector("img")?.src).toMatch(/^blob:/);
    });
    await expect(args.onValueChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ id: "sea.jpg" }),
      expect.objectContaining({ name: "dot.svg", file: dot }),
    ]);

    // Only images are taken, without an `accept`.
    dragFiles("drop", zone, [textFile("notes.txt")]);
    await waitFor(async () => {
      await expect(field.getByRole("alert")).toHaveTextContent(
        "Type not accepted: notes.txt",
      );
    });
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);

    await userEvent.click(
      field.getByRole("button", { name: "Remove sea.jpg" }),
    );
    await waitFor(async () => {
      await expect(field.getAllByRole("listitem")).toHaveLength(1);
    });
    await expect(args.onValueChange).toHaveBeenLastCalledWith([
      expect.objectContaining({ name: "dot.svg" }),
    ]);
  },
};
