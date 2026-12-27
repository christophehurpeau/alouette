import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { RobotRegularIcon } from "alouette-icons/phosphor-icons/Robot";
import { UserRegularIcon } from "alouette-icons/phosphor-icons/User";
import { type ReactNode, useState } from "react";
import { Button } from "../actions/Button";
import type { SVGIconElement } from "../primitives/Icon";
import { View } from "../primitives/View";
import { Story, accentsWithoutNeutral } from "../story-components/Story";
import { Avatar, type AvatarProps } from "./Avatar";
import { AvatarImage } from "./AvatarImage";

type ThisStory = StoryObj<typeof Avatar>;

export default {
  title: "alouette/Data/Avatar",
  component: Avatar,
  parameters: {
    componentSubtitle:
      "Accent disc standing for a person or an account: their picture, their initials, or an icon.",
  },
  argTypes: {
    name: { control: "text" },
    image: { control: false },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    shape: {
      control: "inline-radio",
      options: ["circle", "square"],
      table: { defaultValue: { summary: "circle" } },
    },
    variant: {
      control: "inline-radio",
      options: ["solid", "enabled"],
      table: { defaultValue: { summary: "solid" } },
    },
    accent: { control: "select", options: accentsWithoutNeutral },
  },
} satisfies Meta<typeof Avatar>;

export const PreviewAvatarStory: ThisStory = {
  name: "Avatar Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { name: "Camille Hurel" },
  render: (args) => <Avatar {...args} />,
};

// Inlined, so the stories read nothing from the network.
function portraitUri(color: string): string {
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="15" r="8" fill="${color}"/><circle cx="20" cy="40" r="15" fill="${color}"/></svg>`,
  )}`;
}

interface SizeRowProps {
  name?: string;
  icon?: SVGIconElement;
  image?: ReactNode;
  shape?: AvatarProps["shape"];
  variant?: AvatarProps["variant"];
}

function SizeRow({
  name,
  icon,
  image,
  shape,
  variant,
}: SizeRowProps): ReactNode {
  return (
    <View className="flex-row gap-xs items-center">
      <Avatar
        name={name}
        icon={icon}
        image={image}
        shape={shape}
        variant={variant}
        size="sm"
      />
      <Avatar
        name={name}
        icon={icon}
        image={image}
        shape={shape}
        variant={variant}
        size="md"
      />
      <Avatar
        name={name}
        icon={icon}
        image={image}
        shape={shape}
        variant={variant}
        size="lg"
      />
    </View>
  );
}

interface AccentRowProps {
  variant: AvatarProps["variant"];
}

function AccentRow({ variant }: AccentRowProps): ReactNode {
  return (
    <View className="flex-row gap-xs items-center flex-wrap">
      {accentsWithoutNeutral.map((accent) => (
        <Avatar
          key={accent}
          accent={accent}
          variant={variant}
          name="Camille Hurel"
        />
      ))}
      <Avatar variant={variant} icon={<UserRegularIcon />} />
    </View>
  );
}

export const VariantsAvatarStory: ThisStory = {
  name: "Avatar Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="Sizes">
        <Story.SubSection title="variant=solid (default)">
          <SizeRow name="Camille Hurel" />
          <SizeRow icon={<UserRegularIcon />} />
        </Story.SubSection>
        <Story.SubSection title="variant=enabled">
          <SizeRow name="Camille Hurel" variant="enabled" />
          <SizeRow icon={<UserRegularIcon />} variant="enabled" />
        </Story.SubSection>
      </Story.Section>

      <Story.Section withSurface title="Shapes">
        <Story.SubSection title="shape=circle (default)">
          <SizeRow name="Camille Hurel" />
          <SizeRow
            name="Camille Hurel"
            image={<AvatarImage src={portraitUri("#7a3e9d")} />}
          />
        </Story.SubSection>
        <Story.SubSection title="shape=square">
          <SizeRow shape="square" name="Checkout" />
          <SizeRow
            shape="square"
            name="Checkout"
            image={<AvatarImage src={portraitUri("#1f7a4d")} />}
          />
        </Story.SubSection>
        <Story.SubSection title="picture that cannot be loaded">
          <SizeRow
            name="Camille Hurel"
            image={<AvatarImage src="data:image/png;base64,broken" />}
          />
        </Story.SubSection>
      </Story.Section>

      <Story.Section withSurface title="Accents">
        <Story.SubSection title="variant=solid (default)">
          <AccentRow variant="solid" />
        </Story.SubSection>
        <Story.SubSection title="variant=enabled">
          <AccentRow variant="enabled" />
        </Story.SubSection>
      </Story.Section>

      <Story.Section withSurface title="Initials">
        <View className="flex-row gap-xs items-center flex-wrap">
          <Avatar name="Camille Hurel" />
          <Avatar name="Camille Anne Hurel" />
          <Avatar name="Camille" />
          <Avatar icon={<RobotRegularIcon />} />
        </View>
      </Story.Section>
    </Story>
  ),
};

function ChangingPicture(): ReactNode {
  const [src, setSrc] = useState<string | null>(portraitUri("#7a3e9d"));
  return (
    <View className="flex-row items-center gap-xs">
      <Avatar
        name="Grace Hopper"
        image={src === null ? undefined : <AvatarImage src={src} />}
      />
      <Button
        text="Break the picture"
        onPress={() => {
          setSrc("data:image/png;base64,broken");
        }}
      />
      <Button
        text="Restore the picture"
        onPress={() => {
          setSrc(portraitUri("#1f7a4d"));
        }}
      />
      <Button
        text="Remove the picture"
        onPress={() => {
          setSrc(null);
        }}
      />
    </View>
  );
}

export const TestsAvatarStory: ThisStory = {
  name: "Avatar Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Initials">
        <Avatar name="Camille Hurel" />
        <Avatar name="Camille Anne Hurel" />
        <Avatar name="camille" />
      </Story.Section>
      <Story.Section title="Icons">
        <Avatar name="Build bot" icon={<RobotRegularIcon />} />
        <Avatar icon={<UserRegularIcon />} />
      </Story.Section>
      <Story.Section title="Pictures">
        <Avatar
          name="Ada Lovelace"
          image={<AvatarImage src={portraitUri("#7a3e9d")} />}
        />
        <Avatar
          name="Broken Picture"
          image={<AvatarImage src="data:image/png;base64,broken" />}
        />
        <ChangingPicture />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Two initials at most, whatever the name holds.
    await expect(canvas.getByText("CH")).toBeTruthy();
    await expect(canvas.getByText("CA")).toBeTruthy();
    await expect(canvas.getByText("C")).toBeTruthy();

    // Every form is an image named after the whole name: the initials are
    // hidden, or "Camille Hurel" would be read "CH".
    await expect(
      canvas.getByRole("img", { name: "Camille Hurel" }),
    ).toHaveTextContent("CH");
    await expect(canvas.getByText("CH")).toHaveAttribute("aria-hidden", "true");
    await expect(canvas.getByRole("img", { name: "Build bot" })).toBeTruthy();
    // Without a name, there is nothing to announce: never an unnamed image.
    for (const image of canvas.getAllByRole("img")) {
      await expect(image).toHaveAccessibleName();
    }

    // Trimmed to the caps, the initials center on their ink rather than on
    // ascender + descender. tailwind-merge reads `text-trim-cap` as a text
    // color unless alouette's config registers it.
    await expect(getComputedStyle(canvas.getByText("CH")).textBoxTrim).toBe(
      "trim-both",
    );

    // A picture takes the place of the initials, whether it loads or not, and
    // is named. A broken one draws an icon; another picture starts over.
    await expect(canvas.queryByText("AL")).toBe(null);
    await expect(canvas.queryByText("BP")).toBe(null);
    const ada = canvas.getByRole("img", { name: "Ada Lovelace" });
    const broken = canvas.getByRole("img", { name: "Broken Picture" });
    const changing = canvas.getByRole("img", { name: "Grace Hopper" });
    const drawsBroken = async (
      avatar: HTMLElement,
      expected: boolean,
    ): Promise<void> => {
      await waitFor(async () => {
        await expect(avatar.querySelector(".skeleton")).toBe(null);
        await expect(avatar.querySelector("svg") !== null).toBe(expected);
      });
    };
    await drawsBroken(ada, false);
    await drawsBroken(broken, true);
    await drawsBroken(changing, false);
    await userEvent.click(canvas.getByText("Break the picture"));
    await drawsBroken(changing, true);
    await userEvent.click(canvas.getByText("Restore the picture"));
    await drawsBroken(changing, false);
    // The skeleton's ground fades over the picture, then leaves it alone.
    await waitFor(async () => {
      await expect(changing.querySelector(".animate-fade-out")).toBe(null);
    });
    await userEvent.click(canvas.getByText("Remove the picture"));
    await expect(await canvas.findByText("GH")).toBeVisible();
    await expect(
      canvas.getByRole("img", { name: "Grace Hopper" }),
    ).toHaveTextContent("GH");
  },
};

// Never settles. react-native-web also paints the picture as it arrives, hence
// a `src` that paints nothing.
class PendingImage {}

export const LoadingAvatarStory: ThisStory = {
  name: "Avatar Loading Picture",
  beforeEach: () => {
    const { Image } = window;
    window.Image = PendingImage as typeof window.Image;
    return () => {
      window.Image = Image;
    };
  },
  render: () => (
    <Story>
      <Story.Section withSurface title="Loading">
        <SizeRow
          name="Camille Hurel"
          image={<AvatarImage src="data:image/png;base64,broken" />}
        />
        <SizeRow
          shape="square"
          name="Checkout"
          image={<AvatarImage src="data:image/png;base64,broken" />}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector(".skeleton")).not.toBe(null);
  },
};
