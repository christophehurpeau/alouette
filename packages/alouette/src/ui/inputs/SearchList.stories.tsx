import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test";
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
import { StoryGrid } from "../story-components/StoryGrid";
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
    </>
  );
}

function ProjectUpdated({ option }: { option: ProjectOption }): ReactNode {
  return <Text className="text-xs text-muted">{option.updated}</Text>;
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
      onSelect={fn()}
      {...props}
    />
  );
}

function LongLabelList(
  props: Partial<SearchListProps<ProjectOption>>,
): ReactNode {
  return (
    <View className="w-[260px]">
      <ProjectList
        options={[
          {
            label: "octo-org/every-project-archived-this-year",
            value: "/work/octo-org/every-project-archived-this-year",
            updated: "2 months ago",
          },
          projects[1]!,
        ]}
        {...props}
      />
    </View>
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
    pendingMore: { control: "boolean" },
  },
} satisfies Meta<typeof SearchList>;

export const SearchListPreviewStory: ThisStory = {
  name: "SearchList Preview",
  parameters: { layout: "padded", chromatic: { disableSnapshot: true } },
  args: {
    "aria-label": "Search a project",
    placeholder: "Search a project",
    options: projects,
    onSelect: fn(),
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
      <Story.Section title="Trailing">
        <ProjectList
          renderTrailing={(option) => <ProjectUpdated option={option} />}
        />
      </Story.Section>
      <Story.Section title="Custom rows">
        <ProjectList
          renderOption={(option) => <ProjectRow option={option} />}
          renderTrailing={(option) => <ProjectUpdated option={option} />}
        />
      </Story.Section>
      <Story.Section title="Selecting">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="label">
            <View className="w-[320px]">
              <ProjectList selectingValue="/work/lark" />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="trailing">
            <View className="w-[320px]">
              <ProjectList
                selectingValue="/work/lark"
                renderTrailing={(option) => <ProjectUpdated option={option} />}
              />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="custom rows">
            <View className="w-[320px]">
              <ProjectList
                selectingValue="/work/lark"
                renderOption={(option) => <ProjectRow option={option} />}
                renderTrailing={(option) => <ProjectUpdated option={option} />}
              />
            </View>
          </StoryGrid.Col>
        </StoryGrid.Row>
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
          onSelect={fn()}
        />
      </Story.Section>
      <Story.Section title="Content above the list">
        <ProjectList defaultHighlightedIndex={1}>
          <Text className="font-mono text-xs text-muted">/work</Text>
        </ProjectList>
      </Story.Section>
      <Story.Section title="Pending">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="with options">
            <View className="w-[320px]">
              <ProjectList pending defaultQuery="lark" />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="without options">
            <View className="w-[320px]">
              <ProjectList pending defaultQuery="penguin" options={[]} />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="pendingMore">
            <View className="w-[320px]">
              <ProjectList pendingMore defaultQuery="lark" />
            </View>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Custom filter, on the path">
        <ProjectList
          defaultQuery="work/l"
          filterOption={(option, query) => option.value.includes(query)}
          renderOption={(option) => <ProjectRow option={option} />}
          renderTrailing={(option) => <ProjectUpdated option={option} />}
        />
      </Story.Section>
      <Story.Section title="Empty">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="emptyLabel">
            <View className="w-[320px]">
              <ProjectList defaultQuery="penguin" />
            </View>
          </StoryGrid.Col>
          <StoryGrid.Col title="emptyContent">
            <View className="w-[320px]">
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
            </View>
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Long labels">
        <StoryGrid.Row flexWrap>
          <StoryGrid.Col title="end">
            <LongLabelList />
          </StoryGrid.Col>
          <StoryGrid.Col title="middle">
            <LongLabelList labelTruncation="middle" />
          </StoryGrid.Col>
          <StoryGrid.Col title="start">
            <LongLabelList labelTruncation="start" />
          </StoryGrid.Col>
          <StoryGrid.Col title="none">
            <LongLabelList labelTruncation="none" />
          </StoryGrid.Col>
          <StoryGrid.Col title="custom rows">
            <LongLabelList
              renderOption={(option) => <ProjectRow option={option} />}
              renderTrailing={(option) => <ProjectUpdated option={option} />}
            />
          </StoryGrid.Col>
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Taller than its frame">
        <View className="h-[240px]">
          <SearchList
            aria-label="Search a project"
            className="w-full max-w-[420px]"
            options={manyProjects}
            defaultHighlightedIndex={7}
            onSelect={fn()}
          />
        </View>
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
          onSelect={fn()}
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

function ServerSearchDemo(): ReactNode {
  const [options, setOptions] = useState<SelectOption[]>(projects);
  const [pending, setPending] = useState(false);
  return (
    <>
      <SearchList
        aria-label="Server"
        options={options}
        filterOption={() => true}
        pending={pending}
        onQueryChange={() => {
          setPending(true);
        }}
        onSelect={onSelect}
        onSubmit={onSubmit}
      />
      <Button
        text="Respond empty"
        onPress={() => {
          setOptions([]);
          setPending(false);
        }}
      />
      <Button
        text="Respond"
        onPress={() => {
          setOptions(options.toReversed());
          setPending(false);
        }}
      />
    </>
  );
}

function MoreDemo(): ReactNode {
  const [options, setOptions] = useState<SelectOption[]>(projects.slice(1));
  const [pendingMore, setPendingMore] = useState(true);
  return (
    <>
      <SearchList
        aria-label="More"
        options={options}
        pendingMore={pendingMore}
        onSelect={onSelect}
        onSubmit={onSubmit}
      />
      <Button
        text="Add the rest"
        onPress={() => {
          setOptions(projects);
          setPendingMore(false);
        }}
      />
    </>
  );
}

function SelectingDemo(): ReactNode {
  const [selectingValue, setSelectingValue] = useState<string | null>(
    "/work/lark",
  );
  return (
    <>
      <ProjectList
        aria-label="Selecting"
        selectingValue={selectingValue}
        renderTrailing={(option) => <ProjectUpdated option={option} />}
        onSelect={onSelect}
        onSubmit={onSubmit}
      />
      <Button
        text="Settle"
        onPress={() => {
          setSelectingValue(null);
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
      <Story.Section title="Selecting">
        <SelectingDemo />
      </Story.Section>
      <Story.Section title="Refreshed">
        <RefreshedDemo />
      </Story.Section>
      <Story.Section title="Server search">
        <ServerSearchDemo />
      </Story.Section>
      <Story.Section title="More to come">
        <MoreDemo />
      </Story.Section>
      <Story.Section title="Scrolls">
        <View className="h-[240px]">
          <SearchList
            aria-label="Many"
            options={manyProjects}
            defaultHighlightedIndex={29}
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

    const expectInScroller = async (many: HTMLElement): Promise<void> => {
      await waitFor(async () => {
        const row = highlightedOf(many)!.getBoundingClientRect();
        const scroller = canvas
          .getByRole("listbox", { name: "Many" })
          .parentElement!.parentElement!.getBoundingClientRect();
        await expect(row.top).toBeGreaterThanOrEqual(scroller.top - 1);
        await expect(row.bottom).toBeLessThanOrEqual(scroller.bottom + 1);
      });
    };

    await step("a list opens on its highlight, not the page", async () => {
      const many = canvas.getByRole("combobox", { name: "Many" });
      await expectHighlighted(many, "project-30");
      await expectInScroller(many);
      for (
        let parent = canvasElement.parentElement;
        parent !== null;
        parent = parent.parentElement
      ) {
        await expect(parent.scrollTop).toBe(0);
      }
      await expect(many.getBoundingClientRect().top).toBeGreaterThan(
        window.innerHeight,
      );
    });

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

    await step("the arrows of a composition are left to it", async () => {
      await fireEvent.keyDown(field, { key: "ArrowUp", isComposing: true });
      await fireEvent.keyDown(field, { key: "ArrowUp", keyCode: 229 });
      await expectHighlighted(field, "sparrow");
    });

    await step("Enter chooses the highlighted option", async () => {
      await userEvent.keyboard("{Enter}");
      await expect(onSelect).toHaveBeenCalledExactlyOnceWith(projects[3]);
    });

    await step("typing goes back to the first match", async () => {
      await userEvent.keyboard("a");
      await expectHighlighted(field, "alouette");
      await userEvent.keyboard("{ArrowDown}");
      await expectHighlighted(field, "lark");
      await userEvent.keyboard("r");
      await expectHighlighted(field, "lark");
    });

    await step("so does going back to an earlier query", async () => {
      await userEvent.keyboard("{Backspace}");
      await expectHighlighted(field, "alouette");
      await userEvent.keyboard("r");
    });

    await step("Enter submits a query nothing matches", async () => {
      await userEvent.keyboard("/new{Enter}");
      await expect(onSubmit).toHaveBeenCalledExactlyOnceWith("ar/new");
      await expect(onSelect).toHaveBeenCalledOnce();
      await expect(canvas.getByRole("status")).toHaveTextContent("No result");
      await expect(field).toHaveAttribute("aria-expanded", "false");
      await userEvent.keyboard("{Escape}");
      await expect(field).toHaveValue("");
    });

    await step("Enter does nothing on disabled options alone", async () => {
      onSelect.mockClear();
      onSubmit.mockClear();
      await userEvent.keyboard("archived{Enter}");
      await expect(
        canvas.getByRole("option", { name: "archived" }),
      ).toBeVisible();
      await expect(onSelect).not.toHaveBeenCalled();
      await expect(onSubmit).not.toHaveBeenCalled();
      await userEvent.keyboard("{Escape}");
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

    await step(
      "nothing is chosen while an option is being selected",
      async () => {
        onSelect.mockClear();
        onSubmit.mockClear();
        const selectingList = within(
          canvas.getByRole("listbox", { name: "Selecting" }),
        );
        const lark = selectingList.getByRole("option", { name: "lark" });
        const sparrow = selectingList.getByRole("option", { name: "sparrow" });
        await expect(lark).toHaveAttribute("aria-busy", "true");
        await expect(sparrow).toHaveAttribute("aria-disabled", "true");
        await userEvent.hover(lark);
        await expectHighlighted(
          canvas.getByRole("combobox", { name: "Selecting" }),
          "alouette",
        );
        await userEvent.click(lark);
        await userEvent.click(sparrow, { pointerEventsCheck: 0 });
        await userEvent.type(
          canvas.getByRole("combobox", { name: "Selecting" }),
          "{Enter}penguin{Enter}",
        );
        await expect(onSelect).not.toHaveBeenCalled();
        await expect(onSubmit).not.toHaveBeenCalled();
      },
    );

    await step("the spinner leaves the row as it was", async () => {
      await userEvent.type(
        canvas.getByRole("combobox", { name: "Selecting" }),
        "{Escape}",
      );
      const selectingList = within(
        canvas.getByRole("listbox", { name: "Selecting" }),
      );
      const labelWidth = (): number =>
        selectingList.getByText("lark").getBoundingClientRect().width;
      const whileSelecting = labelWidth();
      await userEvent.click(canvas.getByRole("button", { name: "Settle" }));
      await expect(
        selectingList.getByRole("option", { name: "lark" }),
      ).not.toHaveAttribute("aria-busy");
      await expect(
        selectingList.getByRole("option", { name: "sparrow" }),
      ).not.toHaveAttribute("aria-disabled", "true");
      await expect(labelWidth()).toBe(whileSelecting);
    });

    await step("the highlight follows its option in a new order", async () => {
      const refreshed = canvas.getByRole("combobox", { name: "Refreshed" });
      const reverse = canvas.getByRole("button", { name: "Reverse" });
      const refreshedList = canvas.getByRole("listbox", { name: "Refreshed" });
      await expectHighlighted(refreshed, "alouette");
      await userEvent.click(reverse);
      await expect(
        within(refreshedList).getAllByRole("option")[0],
      ).toHaveTextContent("sparrow");
      await expectHighlighted(refreshed, "alouette");
      await userEvent.type(refreshed, "{ArrowUp}");
      await expectHighlighted(refreshed, "lark");
      await userEvent.click(reverse);
      await expectHighlighted(refreshed, "lark");
    });

    await step("pending results start from their own first match", async () => {
      const server = canvas.getByRole("combobox", { name: "Server" });
      await userEvent.type(server, "a");
      await expectHighlighted(server, "alouette");
      onSelect.mockClear();
      onSubmit.mockClear();
      await userEvent.keyboard("{Enter}");
      await expect(onSelect).not.toHaveBeenCalled();
      await userEvent.click(canvas.getByRole("button", { name: "Respond" }));
      await expectHighlighted(server, "sparrow");
      await userEvent.type(server, "{Enter}");
      await expect(onSelect).toHaveBeenCalledExactlyOnceWith(projects[3]);
    });

    await step("a row moved to can be chosen while pending", async () => {
      const server = canvas.getByRole("combobox", { name: "Server" });
      onSelect.mockClear();
      await userEvent.type(server, "r{ArrowDown}{Enter}");
      await expect(onSelect).toHaveBeenCalledExactlyOnceWith(projects[2]);
    });

    await step("no query is submitted while pending", async () => {
      const server = canvas.getByRole("combobox", { name: "Server" });
      await userEvent.click(
        canvas.getByRole("button", { name: "Respond empty" }),
      );
      await userEvent.type(server, "k{Enter}");
      await expect(onSubmit).not.toHaveBeenCalled();
      await userEvent.click(
        canvas.getByRole("button", { name: "Respond empty" }),
      );
      await userEvent.type(server, "{Enter}");
      await expect(onSubmit).toHaveBeenCalledExactlyOnceWith("ark");
    });

    await step("what is shown can be chosen before the rest", async () => {
      const more = canvas.getByRole("combobox", { name: "More" });
      onSelect.mockClear();
      onSubmit.mockClear();
      await expect(more).toHaveAttribute("aria-busy", "true");
      await userEvent.type(more, "a{Enter}");
      await expect(onSelect).toHaveBeenCalledExactlyOnceWith(projects[1]);
      // the rest may hold what nothing matches yet
      await userEvent.type(more, "louette{Enter}");
      await expect(onSubmit).not.toHaveBeenCalled();
      await userEvent.type(more, "{Escape}");
      await expectHighlighted(more, "lark");
      await userEvent.click(
        canvas.getByRole("button", { name: "Add the rest" }),
      );
      await expect(more).toHaveAttribute("aria-busy", "false");
      await expect(
        within(canvas.getByRole("listbox", { name: "More" })).getAllByRole(
          "option",
        )[0],
      ).toHaveTextContent("alouette");
      await expectHighlighted(more, "lark");
      await userEvent.type(more, "penguin{Enter}");
      await expect(onSubmit).toHaveBeenCalledExactlyOnceWith("penguin");
    });

    await step("the highlighted option is scrolled into view", async () => {
      const many = canvas.getByRole("combobox", { name: "Many" });
      await userEvent.type(many, "{ArrowDown}");
      await expectHighlighted(many, "project-1");
      await expectInScroller(many);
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
