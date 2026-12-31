import { expect, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CalendarRegularIcon } from "alouette-icons/phosphor-icons/Calendar";
import { type ReactNode, useState } from "react";
import { InputText } from "../inputs/InputText";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { Badge } from "./Badge";
import { EditableInline, type EditableInlineProps } from "./EditableInline";

type ThisStory = StoryObj<typeof EditableInline>;

function NameDemo(props: Partial<EditableInlineProps>): ReactNode {
  return (
    <EditableInline
      editAriaLabel="Edit name, Ada Lovelace"
      onEdit={() => {}}
      {...props}
    >
      <Text>Ada Lovelace</Text>
    </EditableInline>
  );
}

export default {
  title: "alouette/Data/EditableInline",
  component: EditableInline,
  parameters: {
    componentSubtitle:
      "A short value which is its own edit button, its icon shown on hover and keyboard focus. Owns no editor: onEdit swaps it for a field, or opens one.",
  },
  argTypes: {
    editAriaLabel: { control: "text" },
  },
} satisfies Meta<typeof EditableInline>;

export const EditableInlinePreviewStory: ThisStory = {
  name: "EditableInline Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { editAriaLabel: "Edit name, Ada Lovelace" },
  render: (args) => <NameDemo editAriaLabel={args.editAriaLabel} />,
};

export const EditableInlineVariantsStory: ThisStory = {
  name: "EditableInline Variants",
  render: () => (
    <Story>
      <Story.Section title="States">
        <NameDemo />
        <NameDemo forceStyle="hover" />
        <NameDemo forceStyle="focus" />
        <NameDemo forceStyle="press" />
      </Story.Section>

      <Story.Section withSurface title="On a surface">
        <NameDemo />
        <NameDemo forceStyle="hover" />
      </Story.Section>

      <Story.Section title="Heading">
        <View role="heading" aria-level={3} aria-label="Quarterly report">
          <EditableInline
            forceStyle="hover"
            editAriaLabel="Rename Quarterly report"
            onEdit={() => {}}
          >
            <Text className="font-heading-bold text-xl">Quarterly report</Text>
          </EditableInline>
        </View>
      </Story.Section>

      <Story.Section title="In a row">
        <View className="flex-row items-center gap-sm">
          <Text className="font-body-bold">Owner</Text>
          <NameDemo forceStyle="hover" />
          <Badge accent="success">Active</Badge>
        </View>
      </Story.Section>

      <Story.Section title="Truncated">
        <View className="w-[220px]">
          <EditableInline
            forceStyle="hover"
            editAriaLabel="Rename Quarterly report of the northern region"
            onEdit={() => {}}
          >
            <Text numberOfLines={1} className="min-w-0 shrink">
              Quarterly report of the northern region
            </Text>
          </EditableInline>
        </View>
      </Story.Section>

      <Story.Section title="Custom edit icon">
        <EditableInline
          forceStyle="hover"
          editAriaLabel="Edit due date, 12 August"
          editIcon={<CalendarRegularIcon />}
          onEdit={() => {}}
        >
          <Text>12 August</Text>
        </EditableInline>
      </Story.Section>
    </Story>
  ),
};

function NameEditor(): ReactNode {
  const [name, setName] = useState("Ada Lovelace");
  const [draft, setDraft] = useState<string | null>(null);

  if (draft !== null) {
    return (
      <InputText
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- opened by the user's own press
        autoFocus
        aria-label="Name"
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={() => {
          setName(draft);
          setDraft(null);
        }}
      />
    );
  }

  return (
    <EditableInline
      editAriaLabel={`Edit name, ${name}`}
      onEdit={() => {
        setDraft(name);
      }}
    >
      <Text>{name}</Text>
    </EditableInline>
  );
}

export const EditableInlineTestsStory: ThisStory = {
  name: "EditableInline Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Swapped for a field">
        <NameEditor />
      </Story.Section>
      <Story.Section title="Takes the place of a plain text">
        <View className="flex-row">
          <Text>Plain value</Text>
          <EditableInline editAriaLabel="Edit value" onEdit={() => {}}>
            <Text>Value</Text>
          </EditableInline>
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", {
      name: "Edit name, Ada Lovelace",
    });
    const icon = button.lastElementChild!;

    // The icon keeps its room while hidden, and comes with the keyboard focus.
    await expect(getComputedStyle(icon).opacity).toBe("0");
    await expect(icon.getBoundingClientRect().width).toBe(16);
    await userEvent.tab();
    await expect(button).toHaveFocus();

    // The ground overflows: the value stands where a plain text would.
    const plain = canvas.getByText("Plain value").getBoundingClientRect();
    const value = canvas.getByText("Value").getBoundingClientRect();
    await expect(value.left).toBeCloseTo(plain.right, 0);
    await expect(value.top).toBeCloseTo(plain.top, 0);

    await userEvent.click(button);
    const field = canvas.getByRole("textbox", { name: "Name" });
    await userEvent.clear(field);
    await userEvent.type(field, "Grace Hopper{Enter}");
    await expect(
      canvas.getByRole("button", { name: "Edit name, Grace Hopper" }),
    ).toBeInTheDocument();
  },
};
