import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  BellDuotoneIcon,
  BellRegularIcon,
} from "alouette-icons/phosphor-icons/Bell";
import { ChatCircleRegularIcon } from "alouette-icons/phosphor-icons/ChatCircle";
import { ImageRegularIcon } from "alouette-icons/phosphor-icons/Image";
import { type ReactNode, useState } from "react";
import { Button } from "../actions/Button";
import { IconButton, type IconButtonProps } from "../actions/IconButton";
import { Box } from "../containers/Box";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { Avatar } from "./Avatar";
import { Indicator, type IndicatorProps } from "./Indicator";

type ThisStory = StoryObj<typeof Indicator>;

export default {
  title: "alouette/Data/Indicator",
  component: Indicator,
  parameters: {
    componentSubtitle:
      "A count or a dot pinned to the corner of an avatar, an icon button or an icon.",
  },
  argTypes: {
    count: { control: "number" },
    dot: { control: "boolean" },
    max: { control: "number", table: { defaultValue: { summary: "99" } } },
    showZero: { control: "boolean" },
    accent: { control: "select", options: neutralAndAccents },
    shape: {
      control: "inline-radio",
      options: ["circle", "square"],
      table: { defaultValue: { summary: "circle" } },
    },
    placement: {
      control: "inline-radio",
      options: ["top-end", "bottom-end"],
      table: { defaultValue: { summary: "top-end" } },
    },
    ringClassName: {
      control: "text",
      table: { defaultValue: { summary: "bg-surface" } },
    },
    children: { control: false },
  },
} satisfies Meta<typeof Indicator>;

export const PreviewIndicatorStory: ThisStory = {
  name: "Indicator Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    count: 3,
    label: "3 unread notifications",
    ringClassName: "bg-screen",
  },
  render: (args) => (
    <Indicator {...args}>
      <IconButton
        aria-label="Notifications"
        icon={<BellRegularIcon />}
        activeIcon={<BellDuotoneIcon />}
        onPress={fn()}
      />
    </Indicator>
  ),
};

interface BellProps extends Pick<
  IndicatorProps,
  | "accent"
  | "count"
  | "dot"
  | "max"
  | "placement"
  | "ringClassName"
  | "showZero"
> {
  variant?: IconButtonProps["variant"];
  size?: IconButtonProps["size"];
  buttonAccent?: IconButtonProps["accent"];
}

function Bell({
  count,
  variant,
  size,
  buttonAccent,
  ...indicatorProps
}: BellProps): ReactNode {
  return (
    <Indicator
      count={count}
      label={count === undefined ? "Unread" : `${count} unread`}
      {...indicatorProps}
    >
      <IconButton
        aria-label="Notifications"
        icon={<BellRegularIcon />}
        activeIcon={<BellDuotoneIcon />}
        variant={variant}
        size={size}
        accent={buttonAccent}
        onPress={fn()}
      />
    </Indicator>
  );
}

function OnlineAvatar({
  name,
  size,
  ...indicatorProps
}: Pick<IndicatorProps, "placement" | "ringClassName"> & {
  name: string;
  size?: "lg" | "md" | "sm";
}): ReactNode {
  return (
    <Indicator dot accent="success" label="Online" {...indicatorProps}>
      <Avatar name={name} size={size} />
    </Indicator>
  );
}

function Row({ children }: { children: ReactNode }): ReactNode {
  return (
    <View className="flex-row flex-wrap items-center gap-m">{children}</View>
  );
}

function Thumbnail(props: { "aria-label"?: string }): ReactNode {
  return (
    <Box
      role="img"
      className="size-[56px] flex-center rounded-xs bg-lowered"
      {...props}
    >
      <Icon icon={<ImageRegularIcon />} size={24} className="text-muted" />
    </Box>
  );
}

interface GroundProps extends Pick<BellProps, "ringClassName"> {
  buttonAccent?: BellProps["buttonAccent"];
}

function Ground({ ringClassName, buttonAccent }: GroundProps): ReactNode {
  return (
    <Row>
      <Bell
        count={3}
        ringClassName={ringClassName}
        buttonAccent={buttonAccent}
      />
      <Bell
        count={12}
        accent="danger"
        variant="soft"
        ringClassName={ringClassName}
        buttonAccent="neutral"
      />
      <OnlineAvatar
        name="Ada Lovelace"
        size="lg"
        placement="bottom-end"
        ringClassName={ringClassName}
      />
    </Row>
  );
}

function ChangingCount(): ReactNode {
  const [count, setCount] = useState(2);
  return (
    <Row>
      <Indicator count={count} label={`${count} unread messages`}>
        <IconButton
          aria-label="Messages"
          icon={<ChatCircleRegularIcon />}
          onPress={fn()}
        />
      </Indicator>
      <Button
        accent="neutral"
        size="sm"
        text="Receive one"
        onPress={() => {
          setCount((current) => current + 1);
        }}
      />
      <Button
        accent="neutral"
        size="sm"
        text="Read all"
        onPress={() => {
          setCount(0);
        }}
      />
    </Row>
  );
}

export const VariantsIndicatorStory: ThisStory = {
  name: "Indicator Variants",
  render: () => (
    <Story>
      <Story.Section withSurface title="Count">
        <Story.SubSection title="On an icon button">
          <Row>
            <Bell count={1} />
            <Bell count={12} />
            <Bell count={99} />
            <Bell count={100} />
          </Row>
        </Story.SubSection>
        <Story.SubSection title="variant=soft, filled">
          <Row>
            <Bell count={3} variant="soft" />
            <Bell count={128} variant="soft" />
            <Bell count={3} variant="filled" />
            <Bell count={128} variant="filled" />
          </Row>
        </Story.SubSection>
        <Story.SubSection title="size=sm, 64">
          <Row>
            <Bell count={3} size="sm" />
            <Bell count={128} size="sm" max={9} />
            <Bell count={3} size={64} />
            <Bell count={128} size={64} />
          </Row>
        </Story.SubSection>
        <Story.SubSection title="max=9">
          <Row>
            <Bell count={9} max={9} />
            <Bell count={10} max={9} />
          </Row>
        </Story.SubSection>
        <Story.SubSection title="Zero: hidden, showZero">
          <Row>
            <Bell count={0} />
            <Bell showZero count={0} />
          </Row>
        </Story.SubSection>
        <Story.SubSection title="Changing">
          <ChangingCount />
        </Story.SubSection>
      </Story.Section>

      <Story.Section withSurface title="Dot">
        <Story.SubSection title="placement=top-end (default)">
          <Row>
            <OnlineAvatar name="Ada Lovelace" size="sm" />
            <OnlineAvatar name="Ada Lovelace" size="md" />
            <OnlineAvatar name="Ada Lovelace" size="lg" />
            <Bell dot />
          </Row>
        </Story.SubSection>
        <Story.SubSection title="placement=bottom-end">
          <Row>
            <OnlineAvatar
              name="Ada Lovelace"
              size="sm"
              placement="bottom-end"
            />
            <OnlineAvatar
              name="Ada Lovelace"
              size="md"
              placement="bottom-end"
            />
            <OnlineAvatar
              name="Ada Lovelace"
              size="lg"
              placement="bottom-end"
            />
          </Row>
        </Story.SubSection>
        <Story.SubSection title="Neither: the child alone">
          <Bell />
        </Story.SubSection>
      </Story.Section>

      <Story.Section withSurface title="shape=square">
        <Row>
          <Indicator shape="square" count={4} label="4 comments">
            <Thumbnail aria-label="Cover" />
          </Indicator>
          <Indicator shape="square" count={128} label="128 comments">
            <Thumbnail aria-label="Cover" />
          </Indicator>
          <Indicator
            dot
            shape="square"
            placement="bottom-end"
            label="New version"
          >
            <Thumbnail aria-label="Cover" />
          </Indicator>
          <Indicator dot shape="square" accent="success" label="Active">
            <Avatar shape="square" size="lg" name="Checkout" />
          </Indicator>
          <Indicator dot shape="square" label="New">
            <Icon icon={<BellRegularIcon />} size={24} />
          </Indicator>
        </Row>
      </Story.Section>

      <Story.Section withSurface title="Accents">
        <Row>
          {neutralAndAccents.map((accent) => (
            <Bell
              key={accent}
              count={3}
              accent={accent}
              buttonAccent="neutral"
            />
          ))}
        </Row>
        <Row>
          {neutralAndAccents.map((accent) => (
            <Indicator key={accent} dot accent={accent} label="Unread">
              <Avatar name="Ada Lovelace" size="lg" />
            </Indicator>
          ))}
        </Row>
      </Story.Section>

      <Story.Section title="Grounds">
        <Story.SubSection title="ringClassName=bg-screen, on the page">
          <Ground ringClassName="bg-screen" />
        </Story.SubSection>
        <Story.SubSection title="bg-surface (default), on a card">
          <Box className="surface">
            <Ground />
          </Box>
        </Story.SubSection>
        <Story.SubSection title="bg-surface (default), on an accented card">
          <Box accent="info" className="surface">
            <Ground buttonAccent="neutral" />
          </Box>
        </Story.SubSection>
        <Story.SubSection title="ringClassName=bg-highlight, on a highlighted ground">
          <Box className="surface bg-highlight">
            <Ground ringClassName="bg-highlight" />
          </Box>
        </Story.SubSection>
        <Story.SubSection title="At the edge of a card, which clips">
          <Row>
            <Box className="surface surface-xxs flex-row items-center gap-sm">
              <Text>Notifications</Text>
              <Bell count={3} />
            </Box>
            <Box className="surface surface-sm flex-row items-center gap-sm">
              <Text>Notifications</Text>
              <Bell count={128} />
            </Box>
          </Row>
        </Story.SubSection>
      </Story.Section>
    </Story>
  ),
};

interface Point {
  x: number;
  y: number;
}

function centerOf(element: Element): Point {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
}

/** The halo and its mark, after the child or after the accent scope around it. */
function markBeside(child: HTMLElement): HTMLElement {
  const anchor =
    child.nextElementSibling ?? child.parentElement?.nextElementSibling;
  const mark = anchor?.querySelector<HTMLElement>("div");
  if (!mark) throw new Error("expected a mark beside the child");
  return mark;
}

async function expectOnRim(
  child: HTMLElement,
  vertical: "bottom" | "top",
): Promise<void> {
  finishAnimations();
  const { width } = child.getBoundingClientRect();
  const center = centerOf(child);
  const mark = centerOf(markBeside(child));
  const offset = (width / 2) * Math.SQRT1_2;
  await expect(Math.abs(mark.x - (center.x + offset))).toBeLessThan(1);
  await expect(
    Math.abs(mark.y - (center.y + (vertical === "top" ? -offset : offset))),
  ).toBeLessThan(1);
}

const pressBell = fn();

function TestedBell(): ReactNode {
  const [count, setCount] = useState(99);
  return (
    <Row>
      <Indicator count={count} label={`${count} unread`}>
        <IconButton
          aria-label="Notifications"
          icon={<BellRegularIcon />}
          onPress={pressBell}
        />
      </Indicator>
      <Button
        text="Receive one"
        onPress={() => {
          setCount((current) => current + 1);
        }}
      />
      <Button
        text="Read all"
        onPress={() => {
          setCount(0);
        }}
      />
    </Row>
  );
}

export const TestsIndicatorStory: ThisStory = {
  name: "Indicator Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section withSurface title="Changing count">
        <TestedBell />
      </Story.Section>
      <Story.Section withSurface title="Zero">
        <Row>
          <Indicator count={0} label="0 drafts">
            <IconButton
              aria-label="Drafts"
              icon={<BellRegularIcon />}
              onPress={fn()}
            />
          </Indicator>
          <Indicator showZero count={0} label="0 tasks">
            <IconButton
              aria-label="Tasks"
              icon={<BellRegularIcon />}
              onPress={fn()}
            />
          </Indicator>
        </Row>
      </Story.Section>
      <Story.Section withSurface title="Circles">
        <Row>
          <OnlineAvatar name="Small Top" size="sm" />
          <OnlineAvatar name="Medium Top" size="md" />
          <OnlineAvatar name="Large Top" size="lg" />
          <OnlineAvatar name="Small Bottom" size="sm" placement="bottom-end" />
          <OnlineAvatar name="Medium Bottom" size="md" placement="bottom-end" />
          <OnlineAvatar name="Large Bottom" size="lg" placement="bottom-end" />
        </Row>
      </Story.Section>
      <Story.Section withSurface title="Icon buttons">
        <Row>
          <Bell count={1} size="sm" />
          <Bell count={12} size="md" />
          <Bell count={345} size={64} />
        </Row>
      </Story.Section>
      <Story.Section withSurface title="Square">
        <Indicator dot shape="square" label="New version">
          <Thumbnail aria-label="Cover" />
        </Indicator>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    pressBell.mockClear();

    // The label joins the button's own name, and the digits are not announced
    // a second time.
    const bell = canvas.getByRole("button", {
      name: "Notifications, 99 unread",
    });
    await expect(
      canvas.getByText("99").closest("[aria-hidden]"),
    ).toHaveAttribute("aria-hidden", "true");
    await expectOnRim(bell, "top");

    // The mark takes no press: one on it reaches the button.
    const mark = centerOf(markBeside(bell));
    const pressed = document.elementFromPoint(mark.x - 6, mark.y + 6);
    if (!pressed) throw new Error("expected an element under the mark");
    await expect(bell.contains(pressed)).toBe(true);
    await userEvent.click(pressed);
    await expect(pressBell).toHaveBeenCalledTimes(1);

    // The mark keeps its layout out of the row: the wrapper is the button.
    const { width, height } = bell.getBoundingClientRect();
    const frame = bell.parentElement?.getBoundingClientRect();
    await expect(frame?.width).toBe(width);
    await expect(frame?.height).toBe(height);

    // Capped in digits, in full in the name.
    await userEvent.click(canvas.getByRole("button", { name: "Receive one" }));
    await expect(bell).toHaveAccessibleName("Notifications, 100 unread");
    await expect(markBeside(bell)).toHaveTextContent("99+");
    await expectOnRim(bell, "top");

    // Two counts above the cap read the same: the text is not replayed.
    const capped = within(markBeside(bell)).getByText("99+");
    await userEvent.click(canvas.getByRole("button", { name: "Receive one" }));
    await expect(bell).toHaveAccessibleName("Notifications, 101 unread");
    await expect(within(markBeside(bell)).getByText("99+")).toBe(capped);

    // Read: the name loses the count at once, the mark folds away.
    await userEvent.click(canvas.getByRole("button", { name: "Read all" }));
    await expect(bell).toHaveAccessibleName("Notifications");
    await waitFor(async () => {
      await expect(bell.nextElementSibling).toBeNull();
    });
    // The button under it is the same element throughout.
    await expect(bell).toBeInTheDocument();

    const drafts = canvas.getByRole("button", { name: "Drafts" });
    await expect(drafts.nextElementSibling).toBeNull();
    const tasks = canvas.getByRole("button", { name: "Tasks, 0 tasks" });
    await expect(markBeside(tasks)).toHaveTextContent("0");

    // An avatar takes no `aria-label`: the mark is named, beside it.
    await expect(canvas.getAllByRole("img", { name: "Online" })).toHaveLength(
      6,
    );
    for (const size of ["Small", "Medium", "Large"]) {
      await expectOnRim(
        canvas.getByRole("img", { name: `${size} Top` }),
        "top",
      );
      await expectOnRim(
        canvas.getByRole("img", { name: `${size} Bottom` }),
        "bottom",
      );
    }
    for (const count of [1, 12, 345]) {
      await expectOnRim(
        canvas.getByRole("button", {
          name: `Notifications, ${count} unread`,
        }),
        "top",
      );
    }

    // On a square, the corner of the box, 2px in.
    const cover = canvas.getByRole("img", { name: "Cover, New version" });
    const box = cover.getBoundingClientRect();
    const corner = centerOf(markBeside(cover));
    await expect(Math.abs(corner.x - (box.right - 2))).toBeLessThan(1);
    await expect(Math.abs(corner.y - (box.top + 2))).toBeLessThan(1);
  },
};
