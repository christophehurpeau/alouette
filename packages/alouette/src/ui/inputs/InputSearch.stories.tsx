import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { BellRegularIcon } from "alouette-icons/phosphor-icons/Bell";
import { BirdRegularIcon } from "alouette-icons/phosphor-icons/Bird";
import { PlusRegularIcon } from "alouette-icons/phosphor-icons/Plus";
import { type ReactNode, useState } from "react";
import { animationDurationsMs } from "../../animationDurationsMs";
import { Button } from "../actions/Button";
import { IconButton } from "../actions/IconButton";
import { DensityScope } from "../containers/DensityScope";
import { Modal } from "../containers/Modal";
import { AppHeader } from "../layout/AppHeader";
import { AppHeaderActions } from "../layout/AppHeaderActions";
import { AppHeaderBrand } from "../layout/AppHeaderBrand";
import { BrandLogo } from "../layout/BrandLogo";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { StoryGrid, stateTitle } from "../story-components/StoryGrid";
import { InputSearch, type InputSearchProps } from "./InputSearch";
import { Select } from "./Select";

type ThisStory = StoryObj<typeof InputSearch>;

type ForcedState = NonNullable<InputSearchProps["forceStyle"]>;

type StateProps = Pick<
  InputSearchProps,
  "defaultValue" | "disabled" | "pending"
>;

function StateCol({
  state,
  ...props
}: StateProps & { state?: ForcedState }): ReactNode {
  return (
    <StoryGrid.Col title={stateTitle(state)}>
      <InputSearch
        aria-label="Search projects"
        placeholder="Search projects"
        forceStyle={state}
        className="sm:w-[250px]"
        {...props}
      />
    </StoryGrid.Col>
  );
}

function StateRow(props: StateProps): ReactNode {
  return (
    <StoryGrid.Row flexWrap loose>
      <StateCol {...props} />
      <StateCol state="hover" {...props} />
      <StateCol state="focus" {...props} />
      <StateCol state="press" {...props} />
    </StoryGrid.Row>
  );
}

function Toolbar(): ReactNode {
  return (
    <View className="flex-row flex-wrap items-center gap-xs">
      <InputSearch
        aria-label="Search projects"
        placeholder="Search projects"
        defaultValue="lark"
        className="w-[260px]"
      />
      <Select
        aria-label="Status"
        defaultValue="active"
        options={[
          { label: "Active", value: "active" },
          { label: "Archived", value: "archived" },
        ]}
      />
      <Button icon={<PlusRegularIcon />} text="New project" />
    </View>
  );
}

export default {
  title: "alouette/Inputs/InputSearch",
  component: InputSearch,
  parameters: {
    componentSubtitle:
      "Search field: a magnifier that turns into a spinner while results load, and a button clearing the query.",
  },
  argTypes: {
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    pending: { control: "boolean" },
    clearLabel: { control: "text" },
  },
} satisfies Meta<typeof InputSearch>;

export const InputSearchPreviewStory: ThisStory = {
  name: "InputSearch Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { "aria-label": "Search projects", placeholder: "Search projects" },
  render: (args) => <InputSearch {...args} />,
};

export const InputSearchVariantsStory: ThisStory = {
  name: "InputSearch Variants",
  render: () => (
    <Story>
      <Story.Section title="Empty">
        <StateRow />
      </Story.Section>
      <Story.Section title="With a query">
        <StateRow defaultValue="alouette" />
      </Story.Section>
      <Story.Section title="Pending">
        <StoryGrid.Row flexWrap>
          <InputSearch
            pending
            aria-label="Search projects"
            placeholder="Search projects"
          />
          <InputSearch
            pending
            aria-label="Search projects"
            defaultValue="alouette"
          />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Disabled">
        <StoryGrid.Row flexWrap>
          <InputSearch
            disabled
            aria-label="Search projects"
            placeholder="Search projects"
          />
          <InputSearch
            disabled
            aria-label="Search projects"
            defaultValue="alouette"
          />
        </StoryGrid.Row>
      </Story.Section>
      <Story.Section title="Read only">
        <InputSearch
          readOnly
          aria-label="Search projects"
          defaultValue="alouette"
        />
      </Story.Section>
      <Story.Section title="Longer than the field">
        <View className="w-[320px] gap-xs">
          <InputSearch
            aria-label="Search projects"
            placeholder="Search a project, an owner or a repository"
          />
          <InputSearch
            aria-label="Search projects"
            defaultValue="every project owned by octo-org and archived this year"
          />
        </View>
      </Story.Section>
      <Story.Section title="In a toolbar">
        <Story.SubSection title="comfortable">
          <Toolbar />
        </Story.SubSection>
        <Story.SubSection title="compact">
          <DensityScope density="compact">
            <Toolbar />
          </DensityScope>
        </Story.SubSection>
      </Story.Section>
      <Story.Section title="In an AppHeader">
        <AppHeader
          contentWidth="full"
          brand={
            <AppHeaderBrand
              brandLogo={<BrandLogo icon={<BirdRegularIcon />} />}
              title="Alouette"
            />
          }
          actions={
            <AppHeaderActions>
              <InputSearch
                aria-label="Search alouette"
                placeholder="Search"
                className="w-[160px] sm:w-[260px]"
              />
              <IconButton
                aria-label="Notifications"
                icon={<BellRegularIcon />}
                size="sm"
                variant="soft"
              />
            </AppHeaderActions>
          }
        />
      </Story.Section>
    </Story>
  ),
};

const onSubmit = fn();
const onValueChange = fn();
const onModalClose = fn();

function ControlledDemo(): ReactNode {
  const [query, setQuery] = useState("lark");
  return (
    <>
      <InputSearch
        aria-label="Controlled"
        clearLabel="Clear controlled"
        value={query}
        onValueChange={setQuery}
      />
      <Text>Query: {query === "" ? "none" : query}</Text>
    </>
  );
}

function PendingDemo(): ReactNode {
  const [pending, setPending] = useState(false);
  return (
    <>
      <InputSearch
        aria-label="Pending"
        clearLabel="Clear pending"
        defaultValue="lark"
        pending={pending}
      />
      <Button
        text="Toggle pending"
        onPress={() => {
          setPending(!pending);
        }}
      />
    </>
  );
}

function ModalDemo(): ReactNode {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <Button
        text="Pick a project"
        onPress={() => {
          setVisible(true);
        }}
      />
      <Modal
        title="Pick a project"
        visible={visible}
        onClose={() => {
          onModalClose();
          setVisible(false);
        }}
      >
        <InputSearch aria-label="Search in the dialog" />
      </Modal>
    </>
  );
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export const InputSearchTestsStory: ThisStory = {
  name: "InputSearch Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Uncontrolled">
        <InputSearch
          aria-label="Search projects"
          onValueChange={onValueChange}
          onSubmit={onSubmit}
        />
      </Story.Section>
      <Story.Section title="Compact">
        <DensityScope density="compact">
          <InputSearch
            aria-label="Compact"
            clearLabel="Clear compact"
            defaultValue="lark"
          />
        </DensityScope>
      </Story.Section>
      <Story.Section title="Controlled">
        <ControlledDemo />
      </Story.Section>
      <Story.Section title="Pending">
        <PendingDemo />
      </Story.Section>
      <Story.Section title="Disabled">
        <InputSearch
          disabled
          aria-label="Disabled"
          clearLabel="Clear disabled"
          defaultValue="lark"
        />
      </Story.Section>
      <Story.Section title="In a dialog">
        <ModalDemo />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    onSubmit.mockClear();
    onValueChange.mockClear();
    onModalClose.mockClear();
    const input = canvas.getByRole("searchbox", { name: "Search projects" });

    await step(
      "role, keyboard hint, no clear button of the browser",
      async () => {
        await expect(input).not.toHaveAttribute("type", "search");
        await expect(input).toHaveAttribute("enterkeyhint", "search");
        await expect(
          canvas.queryByRole("button", { name: "Clear" }),
        ).not.toBeInTheDocument();
      },
    );

    await step("typing keeps the focus as the button appears", async () => {
      await userEvent.type(input, "lark");
      await expect(input).toHaveValue("lark");
      await expect(input).toHaveFocus();
      await expect(onValueChange).toHaveBeenLastCalledWith("lark");
      // Still fading in: there, not yet visible.
      await expect(
        canvas.getByRole("button", { name: "Clear" }),
      ).toBeInTheDocument();
    });

    await step("Enter submits and keeps the focus", async () => {
      await userEvent.keyboard("{Enter}");
      await expect(onSubmit).toHaveBeenCalledOnce();
      await expect(onSubmit).toHaveBeenCalledWith("lark");
      // react-native-web blurs on a timer.
      await wait(20);
      await expect(input).toHaveFocus();
    });

    await step("the button clears and gives the focus back", async () => {
      await userEvent.click(canvas.getByRole("button", { name: "Clear" }));
      await expect(input).toHaveValue("");
      await expect(input).toHaveFocus();
      await expect(onValueChange).toHaveBeenLastCalledWith("");
      await expect(
        canvas.queryByRole("button", { name: "Clear" }),
      ).not.toBeInTheDocument();
    });

    await step("the button is reached and pressed by keyboard", async () => {
      await userEvent.type(input, "wren");
      await userEvent.tab();
      await expect(canvas.getByRole("button", { name: "Clear" })).toHaveFocus();
      await userEvent.keyboard("{Enter}");
      await expect(input).toHaveValue("");
      await expect(input).toHaveFocus();
    });

    await step("Escape clears", async () => {
      await userEvent.type(input, "wren");
      await userEvent.keyboard("{Escape}");
      await expect(input).toHaveValue("");
      await expect(input).toHaveFocus();
    });

    await step("the tap target is as tall and wide as the field", async () => {
      await userEvent.type(input, "lark");
      for (const [field, button] of [
        [input, canvas.getByRole("button", { name: "Clear" })],
        [
          canvas.getByRole("searchbox", { name: "Compact" }),
          canvas.getByRole("button", { name: "Clear compact" }),
        ],
      ] as const) {
        const { top, right, bottom, height } = field.getBoundingClientRect();
        const middle = (top + bottom) / 2;
        for (const [x, y] of [
          [right - 1, middle],
          [right - height + 1, middle],
          [right - height / 2, top + 1],
          [right - height / 2, bottom - 1],
        ] as const) {
          const target = document.elementFromPoint(x, y);
          await expect(button.contains(target)).toBe(true);
        }
      }
      await expect(input.getBoundingClientRect().height).toBe(44);
    });

    await step("controlled", async () => {
      await userEvent.click(
        canvas.getByRole("button", { name: "Clear controlled" }),
      );
      await expect(canvas.getByText("Query: none")).toBeVisible();
      const controlled = canvas.getByRole("searchbox", { name: "Controlled" });
      await expect(controlled).toHaveFocus();
      await userEvent.keyboard("wren");
      await expect(canvas.getByText("Query: wren")).toBeVisible();
    });

    await step("pending leaves the text in place, and editable", async () => {
      const pending = canvas.getByRole("searchbox", { name: "Pending" });
      const { paddingLeft } = getComputedStyle(pending);
      await expect(pending).toHaveAttribute("aria-busy", "false");
      await userEvent.click(
        canvas.getByRole("button", { name: "Toggle pending" }),
      );
      await expect(pending).toHaveAttribute("aria-busy", "true");
      await expect(getComputedStyle(pending).paddingLeft).toBe(paddingLeft);
      await userEvent.type(pending, "s");
      await expect(pending).toHaveValue("larks");
    });

    await step("disabled has nothing to clear", async () => {
      await expect(
        canvas.getByRole("searchbox", { name: "Disabled" }),
      ).toBeDisabled();
      await expect(
        canvas.queryByRole("button", { name: "Clear disabled" }),
      ).not.toBeInTheDocument();
    });

    await step("in a dialog, Escape clears first, then closes", async () => {
      await userEvent.click(
        canvas.getByRole("button", { name: "Pick a project" }),
      );
      const search = await screen.findByRole("searchbox", {
        name: "Search in the dialog",
      });
      await userEvent.type(search, "lark");
      await userEvent.keyboard("{Escape}");
      await expect(search).toHaveValue("");
      await wait(animationDurationsMs.fade * 2);
      await expect(onModalClose).not.toHaveBeenCalled();
      await expect(search).toHaveFocus();

      await userEvent.keyboard("{Escape}");
      await waitFor(async () => {
        await expect(onModalClose).toHaveBeenCalledOnce();
      });
    });
  },
};
