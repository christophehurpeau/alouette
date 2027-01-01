import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  BicycleDuotoneIcon,
  BicycleRegularIcon,
} from "alouette-icons/phosphor-icons/Bicycle";
import {
  TextBDuotoneIcon,
  TextBRegularIcon,
} from "alouette-icons/phosphor-icons/TextB";
import {
  TextItalicDuotoneIcon,
  TextItalicRegularIcon,
} from "alouette-icons/phosphor-icons/TextItalic";
import {
  TextUnderlineDuotoneIcon,
  TextUnderlineRegularIcon,
} from "alouette-icons/phosphor-icons/TextUnderline";
import {
  TrafficConeDuotoneIcon,
  TrafficConeRegularIcon,
} from "alouette-icons/phosphor-icons/TrafficCone";
import {
  TrainDuotoneIcon,
  TrainRegularIcon,
} from "alouette-icons/phosphor-icons/Train";
import { type ReactNode, useState } from "react";
import type { Accent } from "../../core/AlouetteConfig";
import { Button } from "../actions/Button";
import { DensityScope } from "../containers/DensityScope";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import {
  ToggleButtonGroup,
  type ToggleButtonGroupProps,
} from "./ToggleButtonGroup";
import { ToggleButtonGroupItem } from "./ToggleButtonGroupItem";

type ThisStory = StoryObj<typeof ToggleButtonGroup>;

export default {
  title: "alouette/Inputs/ToggleButtonGroup",
  component: ToggleButtonGroup,
  parameters: {
    componentSubtitle:
      "Segmented bar where several items can be on at once: text formatting, weekdays, map layers",
    docs: {
      description: {
        component: `### Accessibility
A \`group\` of toggle buttons: name it with \`aria-label\` or \`aria-labelledby\`. Each item is a \`button\` with \`aria-pressed\` on web, a \`togglebutton\` with the \`checked\` state on native. The items are independent, so each one is a Tab stop, toggled with Space or Enter.

### Usage
~~~tsx
<ToggleButtonGroup aria-label="Layers" values={layers} onValuesChange={setLayers}>
  <ToggleButtonGroupItem value="traffic" label="Traffic" />
  <ToggleButtonGroupItem value="transit" label="Transit" />
</ToggleButtonGroup>
~~~

One value among several is a \`RadioButtonGroup\`, a list of options in a form a \`CheckboxGroup\`, a lone toggle a \`ToggleButton\`.`,
      },
    },
  },
  argTypes: {
    disabled: { control: "boolean" },
    stretch: { control: "boolean" },
    invalid: { control: "boolean" },
    compact: { control: "boolean" },
    variant: { control: "inline-radio", options: ["segmented", "icon"] },
    accent: {
      control: "select",
      options: [undefined, "brand", "danger", "info", "success", "warning"],
    },
  },
} satisfies Meta<typeof ToggleButtonGroup>;

type GroupProps = Omit<ToggleButtonGroupProps, "children">;

interface FormattingGroupProps extends GroupProps {
  /** Renders `icon` alone, so the glyph keeps one weight throughout. */
  withoutActiveIcon?: boolean;
  underlineDisabled?: boolean;
}

function FormattingGroup({
  withoutActiveIcon,
  underlineDisabled,
  ...props
}: FormattingGroupProps): ReactNode {
  return (
    <ToggleButtonGroup aria-label="Formatting" {...props}>
      <ToggleButtonGroupItem
        value="bold"
        label="Bold"
        icon={<TextBRegularIcon />}
        activeIcon={withoutActiveIcon ? undefined : <TextBDuotoneIcon />}
      />
      <ToggleButtonGroupItem
        value="italic"
        label="Italic"
        icon={<TextItalicRegularIcon />}
        activeIcon={withoutActiveIcon ? undefined : <TextItalicDuotoneIcon />}
      />
      <ToggleButtonGroupItem
        disabled={underlineDisabled}
        value="underline"
        label="Underline"
        icon={<TextUnderlineRegularIcon />}
        activeIcon={
          withoutActiveIcon ? undefined : <TextUnderlineDuotoneIcon />
        }
      />
    </ToggleButtonGroup>
  );
}

function WeekdaysGroup(props: GroupProps): ReactNode {
  return (
    <ToggleButtonGroup compact aria-label="Weekdays" {...props}>
      <ToggleButtonGroupItem value="mon" label="M" aria-label="Monday" />
      <ToggleButtonGroupItem value="tue" label="T" aria-label="Tuesday" />
      <ToggleButtonGroupItem value="wed" label="W" aria-label="Wednesday" />
      <ToggleButtonGroupItem value="thu" label="T" aria-label="Thursday" />
      <ToggleButtonGroupItem value="fri" label="F" aria-label="Friday" />
      <ToggleButtonGroupItem value="sat" label="S" aria-label="Saturday" />
      <ToggleButtonGroupItem value="sun" label="S" aria-label="Sunday" />
    </ToggleButtonGroup>
  );
}

interface StylesGroupProps extends GroupProps {
  codeDisabled?: boolean;
}

function StylesGroup({ codeDisabled, ...props }: StylesGroupProps): ReactNode {
  return (
    <ToggleButtonGroup aria-label="Styles" {...props}>
      <ToggleButtonGroupItem value="bold" label="Bold" />
      <ToggleButtonGroupItem value="italic" label="Italic" />
      <ToggleButtonGroupItem
        disabled={codeDisabled}
        value="code"
        label="Code"
      />
    </ToggleButtonGroup>
  );
}

interface LayersGroupProps extends GroupProps {
  cyclingDisabled?: boolean;
  /** Two items, icon and label fitting a phone. */
  withoutCycling?: boolean;
}

function LayersGroup({
  cyclingDisabled,
  withoutCycling,
  ...props
}: LayersGroupProps): ReactNode {
  return (
    <ToggleButtonGroup aria-label="Layers" {...props}>
      <ToggleButtonGroupItem
        value="traffic"
        label="Traffic"
        icon={<TrafficConeRegularIcon />}
        activeIcon={<TrafficConeDuotoneIcon />}
      />
      <ToggleButtonGroupItem
        value="transit"
        label="Transit"
        icon={<TrainRegularIcon />}
        activeIcon={<TrainDuotoneIcon />}
      />
      {withoutCycling ? null : (
        <ToggleButtonGroupItem
          disabled={cyclingDisabled}
          value="cycling"
          label="Cycling"
          icon={<BicycleRegularIcon />}
          activeIcon={<BicycleDuotoneIcon />}
        />
      )}
    </ToggleButtonGroup>
  );
}

function AccentVariant({ accent }: { accent?: Accent }): ReactNode {
  return (
    <Story.SubSection withSurface title={accent ?? "Default"}>
      <StylesGroup accent={accent} defaultValues={["bold", "italic"]} />
      <FormattingGroup
        variant="icon"
        accent={accent}
        defaultValues={["bold", "italic"]}
      />
    </Story.SubSection>
  );
}

export const PreviewToggleButtonGroupStory: ThisStory = {
  name: "ToggleButtonGroup Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  render: (args) => (
    <ToggleButtonGroup
      aria-label="Layers"
      defaultValues={["traffic"]}
      {...args}
    >
      <ToggleButtonGroupItem value="traffic" label="Traffic" />
      <ToggleButtonGroupItem value="transit" label="Transit" />
      <ToggleButtonGroupItem value="cycling" label="Cycling" />
    </ToggleButtonGroup>
  ),
};

export const VariantsToggleButtonGroupStory: ThisStory = {
  name: "ToggleButtonGroup Variants",
  render: () => (
    <Story>
      <Story.Section title="Pressed items">
        <Story.SubSection withSurface title="None">
          <StylesGroup />
        </Story.SubSection>
        <Story.SubSection withSurface title="One">
          <StylesGroup defaultValues={["italic"]} />
        </Story.SubSection>
        <Story.SubSection withSurface title="Several">
          <StylesGroup defaultValues={["bold", "code"]} />
        </Story.SubSection>
        <Story.SubSection withSurface title="Adjacent">
          <StylesGroup defaultValues={["bold", "italic"]} />
        </Story.SubSection>
        <Story.SubSection withSurface title="All">
          <StylesGroup defaultValues={["bold", "italic", "code"]} />
        </Story.SubSection>
      </Story.Section>
      <Story.Section title="Sizing">
        <Story.SubSection withSurface title="compact">
          <StylesGroup compact defaultValues={["bold", "italic"]} />
          <WeekdaysGroup defaultValues={["mon", "tue", "sat"]} />
        </Story.SubSection>
        <Story.SubSection withSurface title="stretch">
          <WeekdaysGroup stretch defaultValues={["mon", "tue", "sat"]} />
          <FormattingGroup
            stretch
            variant="icon"
            defaultValues={["bold", "italic"]}
          />
        </Story.SubSection>
        <Story.SubSection withSurface title="Narrow frame">
          <View className="max-w-[280px] gap-m">
            <ToggleButtonGroup
              compact
              aria-label="Long labels"
              defaultValues={["transport", "cycling"]}
            >
              <ToggleButtonGroupItem value="traffic" label="Traffic" />
              <ToggleButtonGroupItem
                value="transport"
                label="Public transport"
              />
              <ToggleButtonGroupItem value="cycling" label="Cycling lanes" />
            </ToggleButtonGroup>
            <WeekdaysGroup defaultValues={["mon", "tue", "sat"]} />
          </View>
        </Story.SubSection>
      </Story.Section>
      <Story.Section title="Accents">
        <AccentVariant />
        <AccentVariant accent="brand" />
        <AccentVariant accent="danger" />
        <AccentVariant accent="success" />
      </Story.Section>
      <Story.Section title="Icon">
        <Story.SubSection withSurface title="Icon and label">
          <LayersGroup withoutCycling defaultValues={["traffic"]} />
          <LayersGroup withoutCycling defaultValues={["traffic", "transit"]} />
        </Story.SubSection>
        <Story.SubSection withSurface title="Icon chips">
          <FormattingGroup variant="icon" />
          <FormattingGroup variant="icon" defaultValues={["bold"]} />
          <FormattingGroup
            variant="icon"
            defaultValues={["bold", "italic", "underline"]}
          />
        </Story.SubSection>
        <Story.SubSection withSurface title="Without activeIcon">
          <FormattingGroup
            withoutActiveIcon
            variant="icon"
            defaultValues={["bold", "italic"]}
          />
        </Story.SubSection>
      </Story.Section>
      <Story.Section title="Disabled">
        <Story.SubSection withSurface title="Group">
          <StylesGroup disabled defaultValues={["bold", "italic"]} />
          <FormattingGroup
            disabled
            variant="icon"
            defaultValues={["bold", "italic"]}
          />
        </Story.SubSection>
        <Story.SubSection withSurface title="Item">
          <StylesGroup codeDisabled defaultValues={["bold"]} />
          <StylesGroup codeDisabled defaultValues={["italic", "code"]} />
          <FormattingGroup
            underlineDisabled
            variant="icon"
            defaultValues={["bold"]}
          />
        </Story.SubSection>
      </Story.Section>
      <Story.Section title="Invalid">
        <Story.SubSection withSurface title="invalid">
          <StylesGroup invalid />
          <StylesGroup invalid defaultValues={["bold", "italic"]} />
        </Story.SubSection>
      </Story.Section>
      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <Story.SubSection withSurface title="Compact density scope">
            <StylesGroup defaultValues={["bold", "italic"]} />
            <FormattingGroup
              variant="icon"
              defaultValues={["bold", "italic"]}
            />
          </Story.SubSection>
        </DensityScope>
      </Story.Section>
    </Story>
  ),
};

const onLayersChange = fn();

function SwappedLayersGroup(): ReactNode {
  const [layers, setLayers] = useState(["traffic"]);
  return (
    <>
      <LayersGroup
        aria-label="Swapped layers"
        values={layers}
        onValuesChange={setLayers}
      />
      <Button
        size="sm"
        className="self-start"
        text="Cycling only"
        onPress={() => {
          setLayers(["cycling"]);
        }}
      />
    </>
  );
}

export const TestsToggleButtonGroupStory: ThisStory = {
  name: "ToggleButtonGroup Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Uncontrolled">
        <LayersGroup
          cyclingDisabled
          defaultValues={["traffic"]}
          onValuesChange={onLayersChange}
        />
      </Story.Section>
      <Story.Section title="Controlled">
        <LayersGroup aria-label="Locked layers" values={["traffic"]} />
        <SwappedLayersGroup />
      </Story.Section>
      <Story.Section title="Icon">
        <FormattingGroup variant="icon" />
      </Story.Section>
      <Story.Section title="Disabled">
        <LayersGroup
          disabled
          aria-label="Disabled layers"
          defaultValues={["traffic"]}
        />
      </Story.Section>
      <Story.Section title="Sizing">
        <View className="w-[280px] gap-m">
          <LayersGroup aria-label="Narrow layers" />
          <WeekdaysGroup />
          <WeekdaysGroup stretch aria-label="Stretched weekdays" />
        </View>
      </Story.Section>
      <Story.Section title="Compact density">
        <DensityScope density="compact">
          <LayersGroup aria-label="Compact density" />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    onLayersChange.mockClear();
    const canvas = within(canvasElement);

    const group = canvas.getByRole("group", { name: "Layers" });
    const traffic = within(group).getByRole("button", { name: "Traffic" });
    const transit = within(group).getByRole("button", { name: "Transit" });
    const cycling = within(group).getByRole("button", { name: "Cycling" });

    await expect(traffic).toHaveAttribute("aria-pressed", "true");
    await expect(transit).toHaveAttribute("aria-pressed", "false");
    await expect(traffic).not.toHaveAttribute("aria-checked");
    await expect(cycling).toHaveAttribute("aria-disabled", "true");

    // The bar is exactly 44px and each item's tap target fills it, although the
    // visible chip is shorter.
    await expect(group.getBoundingClientRect().height).toBe(44);
    for (const item of [traffic, transit, cycling]) {
      await expect(item.getBoundingClientRect().height).toBeGreaterThanOrEqual(
        44,
      );
    }

    // Several items are on at once, and each press flips its own item only.
    await userEvent.click(transit);
    await expect(transit).toHaveAttribute("aria-pressed", "true");
    await expect(traffic).toHaveAttribute("aria-pressed", "true");
    await expect(onLayersChange).toHaveBeenLastCalledWith([
      "traffic",
      "transit",
    ]);
    await userEvent.click(traffic);
    await expect(traffic).toHaveAttribute("aria-pressed", "false");
    await expect(transit).toHaveAttribute("aria-pressed", "true");
    await expect(onLayersChange).toHaveBeenLastCalledWith(["transit"]);

    cycling.click();
    await expect(cycling).toHaveAttribute("aria-pressed", "false");
    await expect(onLayersChange).toHaveBeenCalledTimes(2);

    // Each enabled item is a Tab stop; Space and Enter toggle, arrows do not
    // move.
    traffic.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(traffic).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(traffic).toHaveAttribute("aria-pressed", "true");
    await userEvent.tab();
    await expect(transit).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(transit).toHaveAttribute("aria-pressed", "false");
    await expect(traffic).toHaveAttribute("aria-pressed", "true");
    await userEvent.tab();
    await expect(cycling).not.toHaveFocus();
    await expect(group).not.toContainElement(
      document.activeElement as HTMLElement,
    );

    // A controlled group whose app ignores the change keeps its values.
    const locked = within(canvas.getByRole("group", { name: "Locked layers" }));
    await userEvent.click(locked.getByRole("button", { name: "Transit" }));
    await expect(
      locked.getByRole("button", { name: "Transit" }),
    ).toHaveAttribute("aria-pressed", "false");

    // One item released as another is pressed: the chips are independent, none
    // slides to the other.
    const swapped = within(
      canvas.getByRole("group", { name: "Swapped layers" }),
    );
    canvas.getByRole("button", { name: "Cycling only" }).click();
    const swappedCycling = swapped.getByRole("button", { name: "Cycling" });
    await waitFor(() =>
      expect(swappedCycling).toHaveAttribute("aria-pressed", "true"),
    );
    await expect(
      swappedCycling
        .getAnimations({ subtree: true })
        .filter(
          (animation) =>
            animation instanceof CSSTransition &&
            ["top", "right", "bottom", "left"].includes(
              animation.transitionProperty,
            ),
        ),
    ).toHaveLength(0);

    // Icon group: the label is the accessible name only, and the square chip
    // sits in a 44x44 tap target.
    const iconGroup = canvas.getByRole("group", { name: "Formatting" });
    await expect(within(iconGroup).queryByText("Bold")).toBeNull();
    await expect(iconGroup.getBoundingClientRect().height).toBe(44);
    for (const name of ["Bold", "Italic", "Underline"]) {
      const item = within(iconGroup).getByRole("button", { name });
      const rect = item.getBoundingClientRect();
      await expect(rect.height).toBeGreaterThanOrEqual(44);
      await expect(rect.width).toBeGreaterThanOrEqual(44);
      await userEvent.click(item);
    }
    await expect(
      within(iconGroup).getAllByRole("button", { pressed: true }),
    ).toHaveLength(3);

    const disabledTraffic = within(
      canvas.getByRole("group", { name: "Disabled layers" }),
    ).getByRole("button", { name: "Traffic" });
    disabledTraffic.click();
    await expect(disabledTraffic).toHaveAttribute("aria-pressed", "true");

    // A bar never outgrows its frame: every item stays inside it.
    const narrow = canvas.getByRole("group", { name: "Narrow layers" });
    await expect(narrow.getBoundingClientRect().width).toBe(280);
    for (const item of within(narrow).getAllByRole("button")) {
      await expect(item.getBoundingClientRect().right).toBeLessThanOrEqual(
        narrow.getBoundingClientRect().right,
      );
    }

    // With room to spare it is as wide as its content, unless stretched.
    const weekdays = canvas.getByRole("group", { name: "Weekdays" });
    await expect(weekdays.getBoundingClientRect().width).toBeLessThan(280);
    await expect(
      canvas
        .getByRole("group", { name: "Stretched weekdays" })
        .getBoundingClientRect().width,
    ).toBe(280);
    await expect(
      within(weekdays).getByRole("button", { name: "Thursday" }),
    ).toHaveTextContent("T");

    // A compact scope brings the bar and every tap target to 36px.
    const densityGroup = canvas.getByRole("group", { name: "Compact density" });
    await expect(densityGroup.getBoundingClientRect().height).toBe(36);
    for (const item of within(densityGroup).getAllByRole("button")) {
      await expect(item.getBoundingClientRect().height).toBe(36);
    }
  },
};
