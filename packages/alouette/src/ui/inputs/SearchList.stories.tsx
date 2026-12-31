import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FolderRegularIcon } from "alouette-icons/phosphor-icons/Folder";
import { type ReactNode, useState } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import { Button } from "../actions/Button";
import { DensityScope } from "../containers/DensityScope";
import { Modal } from "../containers/Modal";
import { EmptyState } from "../feedback/EmptyState";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { SearchList, type SearchListProps } from "./SearchList";
import type { SelectOption } from "./Select.shared";

type ThisStory = StoryObj<typeof SearchList>;

interface ProjectOption extends SelectOption {
  updated: string;
}

const projects: ProjectOption[] = [
  { label: "alouette", value: "/work/alouette", updated: "now" },
  { label: "lark", value: "/work/lark", updated: "2m" },
  { label: "nightingale", value: "/work/nightingale", updated: "1h" },
  { label: "sparrow", value: "/work/sparrow", updated: "3d" },
];

const manyProjects: SelectOption[] = Array.from({ length: 30 }, (_, index) => ({
  label: `project-${index + 1}`,
  value: `/work/project-${index + 1}`,
}));

const ignore = (): void => {};

function ProjectRow({ option }: { option: ProjectOption }): ReactNode {
  return (
    <>
      <Icon icon={<FolderRegularIcon />} size={20} className="text-muted" />
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="text-sm">
          {option.label}
        </Text>
        <Text numberOfLines={1} className="text-xs text-muted">
          {option.value}
        </Text>
      </View>
      <Text className="text-xs text-muted">{option.updated}</Text>
    </>
  );
}

function ProjectList(
  props: Partial<SearchListProps<ProjectOption>>,
): ReactNode {
  return (
    <SearchList
      aria-label="Search a project"
      placeholder="Search a project"
      options={projects}
      className="w-full max-w-[420px]"
      onSelect={ignore}
      {...props}
    />
  );
}

export default {
  title: "alouette/Inputs/SearchList",
  component: SearchList,
  parameters: {
    componentSubtitle:
      "Search field above the options it filters, always in view. The arrows move the highlight and Enter chooses.",
  },
  argTypes: {
    placeholder: { control: "text" },
    emptyLabel: { control: "text" },
    pending: { control: "boolean" },
  },
} satisfies Meta<typeof SearchList>;

export const SearchListPreviewStory: ThisStory = {
  name: "SearchList Preview",
  parameters: { layout: "padded", chromatic: { disableSnapshot: true } },
  args: {
    "aria-label": "Search a project",
    placeholder: "Search a project",
    options: projects,
    onSelect: ignore,
  },
  render: (args) => <SearchList {...args} />,
};

export const SearchListVariantsStory: ThisStory = {
  name: "SearchList Variants",
  render: () => (
    <Story>
      <Story.Section title="Default">
        <ProjectList />
      </Story.Section>
      <Story.Section title="On a surface">
        <View className="surface max-w-[460px]">
          <ProjectList />
        </View>
      </Story.Section>
      <Story.Section title="Custom rows">
        <ProjectList
          renderOption={(option) => <ProjectRow option={option} />}
        />
      </Story.Section>
      <Story.Section title="Busy">
        <ProjectList busyValue="/work/lark" />
        <ProjectList
          busyValue="/work/lark"
          renderOption={(option) => <ProjectRow option={option} />}
        />
      </Story.Section>
      <Story.Section title="Groups and disabled options">
        <SearchList
          aria-label="Search a bird"
          className="w-full max-w-[420px]"
          options={[
            {
              label: "Songbirds",
              options: [
                { label: "Lark", value: "lark" },
                { label: "Robin (away)", value: "robin", disabled: true },
              ],
            },
            {
              label: "Raptors",
              options: [
                { label: "Falcon", value: "falcon" },
                { label: "Owl", value: "owl" },
              ],
            },
          ]}
          onSelect={ignore}
        />
      </Story.Section>
      <Story.Section title="Content above the list">
        <ProjectList defaultHighlightedIndex={1}>
          <Text className="font-mono text-xs text-muted">/work</Text>
        </ProjectList>
      </Story.Section>
      <Story.Section title="Pending">
        <ProjectList pending defaultQuery="lark" />
      </Story.Section>
      <Story.Section title="Empty">
        <ProjectList defaultQuery="penguin" />
        <ProjectList
          options={[]}
          emptyContent={
            <EmptyState
              level={3}
              icon={<FolderRegularIcon />}
              title="No project yet"
            />
          }
        />
      </Story.Section>
      <Story.Section title="Long labels">
        <SearchList
          aria-label="Search a long name"
          className="w-[260px]"
          options={[
            {
              label: "every project owned by octo-org and archived this year",
              value: "long",
            },
            { label: "lark", value: "lark" },
          ]}
          onSelect={ignore}
        />
      </Story.Section>
      <Story.Section title="Compact">
        <DensityScope density="compact">
          <ProjectList />
        </DensityScope>
      </Story.Section>
    </Story>
  ),
};

const onSelect = fn();
const onSubmit = fn();
const onModalClose = fn();

function ModalDemo(): ReactNode {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button
        text="Switch project"
        onPress={() => {
          setVisible(true);
        }}
      />
      <Modal
        title="Switch project"
        visible={visible}
        onClose={() => {
          onModalClose();
          setVisible(false);
        }}
      >
        <SearchList
          // oxlint-disable-next-line jsx-a11y/no-autofocus -- opened to be typed in
          autoFocus
          aria-label="Search in the dialog"
          listClassName="h-[200px]"
          options={projects}
          onSelect={ignore}
        />
      </Modal>
    </>
  );
}

function RefreshedDemo(): ReactNode {
  const [options, setOptions] = useState<SelectOption[]>(projects);
  return (
    <>
      <SearchList
        aria-label="Refreshed"
        options={options}
        onSelect={onSelect}
      />
      <Button
        text="Reverse"
        onPress={() => {
          setOptions(options.toReversed());
        }}
      />
    </>
  );
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export const SearchListTestsStory: ThisStory = {
  name: "SearchList Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Keyboard">
        <SearchList
          aria-label="Search a project"
          options={[
            projects[0]!,
            { label: "archived", value: "archived", disabled: true },
            ...projects.slice(1),
          ]}
          onSelect={onSelect}
          onSubmit={onSubmit}
        />
      </Story.Section>
      <Story.Section title="Busy">
        <SearchList
          aria-label="Busy"
          options={projects}
          busyValue="/work/lark"
          onSelect={onSelect}
          onSubmit={onSubmit}
        />
      </Story.Section>
      <Story.Section title="Refreshed">
        <RefreshedDemo />
      </Story.Section>
      <Story.Section title="Scrolls">
        <View className="h-[240px]">
          <SearchList
            aria-label="Many"
            options={manyProjects}
            onSelect={onSelect}
          />
        </View>
      </Story.Section>
      <Story.Section title="In a dialog">
        <ModalDemo />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    onSelect.mockClear();
    onSubmit.mockClear();
    onModalClose.mockClear();

    const highlightedOf = (field: HTMLElement): HTMLElement | null =>
      canvasElement.ownerDocument.querySelector<HTMLElement>(
        `#${CSS.escape(field.getAttribute("aria-activedescendant") ?? "none")}`,
      );
    const expectHighlighted = async (
      field: HTMLElement,
      name: string,
    ): Promise<void> => {
      await waitFor(() => expect(highlightedOf(field)).toHaveTextContent(name));
    };

    const field = canvas.getByRole("combobox", { name: "Search a project" });
    const list = canvas.getByRole("listbox", { name: "Search a project" });

    await step("the arrows skip a disabled option and wrap", async () => {
      await expect(field).toHaveAttribute("aria-controls", list.id);
      await userEvent.click(field);
      await expectHighlighted(field, "alouette");
      await userEvent.keyboard("{ArrowDown}");
      await expectHighlighted(field, "lark");
      await userEvent.keyboard("{ArrowUp}{ArrowUp}");
      await expectHighlighted(field, "sparrow");
      await expect(field).toHaveFocus();
    });

    await step("Enter chooses the highlighted option", async () => {
      await userEvent.keyboard("{Enter}");
      await expect(onSelect).toHaveBeenCalledExactlyOnceWith(projects[3]);
    });

    await step("typing goes back to the first match", async () => {
      await userEvent.keyboard("a");
      await expectHighlighted(field, "alouette");
      await userEvent.keyboard("r");
      await expectHighlighted(field, "lark");
    });

    await step("Enter submits a query nothing matches", async () => {
      await userEvent.keyboard("/new{Enter}");
      await expect(onSubmit).toHaveBeenCalledExactlyOnceWith("ar/new");
      await expect(onSelect).toHaveBeenCalledOnce();
      await expect(canvas.getByRole("status")).toHaveTextContent("No results");
      await expect(field).toHaveAttribute("aria-expanded", "false");
      await userEvent.keyboard("{Escape}");
      await expect(field).toHaveValue("");
    });

    await step(
      "a press chooses and leaves the focus in the field",
      async () => {
        onSelect.mockClear();
        await userEvent.click(
          within(
            canvas.getByRole("listbox", { name: "Search a project" }),
          ).getByRole("option", { name: "nightingale" }),
        );
        await expect(onSelect).toHaveBeenCalledExactlyOnceWith(projects[2]);
        await expect(field).toHaveFocus();
      },
    );

    await step("nothing is chosen while an option is busy", async () => {
      onSelect.mockClear();
      onSubmit.mockClear();
      const busyList = within(canvas.getByRole("listbox", { name: "Busy" }));
      await expect(
        busyList.getByRole("option", { name: "lark" }),
      ).toHaveAttribute("aria-busy", "true");
      await userEvent.click(busyList.getByRole("option", { name: "sparrow" }));
      await userEvent.type(
        canvas.getByRole("combobox", { name: "Busy" }),
        "{Enter}penguin{Enter}",
      );
      await expect(onSelect).not.toHaveBeenCalled();
      await expect(onSubmit).not.toHaveBeenCalled();
    });

    await step("the highlight follows its option in a new order", async () => {
      const refreshed = canvas.getByRole("combobox", { name: "Refreshed" });
      await userEvent.type(refreshed, "{ArrowDown}");
      await expectHighlighted(refreshed, "lark");
      await userEvent.click(canvas.getByRole("button", { name: "Reverse" }));
      await expectHighlighted(refreshed, "lark");
    });

    await step("the highlighted option is scrolled into view", async () => {
      const many = canvas.getByRole("combobox", { name: "Many" });
      await userEvent.type(many, "{ArrowUp}");
      await expectHighlighted(many, "project-30");
      await waitFor(async () => {
        const row = highlightedOf(many)!.getBoundingClientRect();
        const scroller = canvas
          .getByRole("listbox", { name: "Many" })
          .parentElement!.parentElement!.getBoundingClientRect();
        await expect(row.bottom).toBeLessThanOrEqual(scroller.bottom + 1);
      });
    });

    await step("Escape clears before it closes a dialog", async () => {
      await userEvent.click(
        canvas.getByRole("button", { name: "Switch project" }),
      );
      const body = within(canvasElement.ownerDocument.body);
      const inDialog = await body.findByRole("combobox", {
        name: "Search in the dialog",
      });
      await waitFor(() => expect(inDialog).toHaveFocus());
      // A dialog answers Escape once it has faded in.
      await wait(animationDurationsMs.fade * 2);
      await userEvent.keyboard("lark{Escape}");
      await expect(inDialog).toHaveValue("");
      await expect(onModalClose).not.toHaveBeenCalled();
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(onModalClose).toHaveBeenCalledOnce());
    });
  },
};
