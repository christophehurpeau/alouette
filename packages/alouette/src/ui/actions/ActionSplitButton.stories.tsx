import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlayRegularIcon } from "alouette-icons/phosphor-icons/Play";
import { type ReactNode, useState } from "react";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { finishAnimations } from "../story-components/finishAnimations";
import { ActionSplitButton } from "./ActionSplitButton";
import { SplitButtonOption } from "./SplitButtonOption";

type ThisStory = StoryObj<typeof ActionSplitButton>;

export default {
  title: "alouette/Actions/ActionSplitButton",
  component: ActionSplitButton,
  parameters: {
    componentSubtitle:
      "A SplitButton whose main button runs a promise-returning onPress, showing a spinner while pending and the rejection under the group",
    docs: {
      description: {
        component: `### Usage
~~~tsx
<ActionSplitButton
  expectedDurationMs={1_000}
  menuLabel="Resume options"
  defaultValue="terminal"
  icon={<PlayRegularIcon />}
  onPress={(target) => resumeSession(target)}
  errorToMessage={(error) =>
    error instanceof Error ? error.message : "Failed"
  }
>
  <SplitButtonOption value="terminal" label="Resume" />
  <SplitButtonOption value="browser" label="Resume in a browser" />
</ActionSplitButton>
~~~

- \`onPress\` receives the selected option's \`value\`; the promise it returns drives the main button's \`state\`, as \`ActionButton\` does
- The caret is disabled while the promise is pending, so the action cannot be swapped under it
- A rejection is mapped by \`errorToMessage\` and rendered under the group; \`errorMessageVariant="flat"\` inside a raised surface
- Every other prop is \`SplitButton\`'s, except \`action\` and \`state\`, which it owns`,
      },
    },
  },
} satisfies Meta<typeof ActionSplitButton>;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function rejectAfter(ms: number, message: string): Promise<never> {
  return new Promise((_resolve, reject) => {
    setTimeout(() => {
      reject(new Error(message));
    }, ms);
  });
}

function errorToMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

function ResumeOptions(): ReactNode {
  return (
    <>
      <SplitButtonOption
        value="terminal"
        label="Resume"
        description="Reopens the session in its terminal."
      />
      <SplitButtonOption
        value="browser"
        label="Resume in a browser"
        description="Reopens the session with a browser attached."
      />
    </>
  );
}

export const ActionSplitButtonPreviewStory: ThisStory = {
  name: "ActionSplitButton Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    menuLabel: "Resume options",
    defaultValue: "terminal",
    expectedDurationMs: 1000,
    variant: "tonal",
    size: "md",
    disabled: false,
    onValueChange: fn(),
  },
  render: (args) => (
    <ActionSplitButton
      {...args}
      icon={<PlayRegularIcon />}
      errorToMessage={errorToMessage}
      onPress={() => delay(1500)}
    >
      <ResumeOptions />
    </ActionSplitButton>
  ),
};

export const ActionSplitButtonVariantsStory: ThisStory = {
  name: "ActionSplitButton Variants",
  parameters: { reviewtools: { modes: ["light", "dark"] } },
  render: () => (
    <Story documentation="Press a main button below to see it in action: the spinner replaces the icon while pending, the caret is disabled while it is pending, and a rejection is rendered under the group.">
      <Story.Section title="Resolves">
        <ActionSplitButton
          expectedDurationMs={1000}
          menuLabel="Resume options, resolves"
          defaultValue="terminal"
          icon={<PlayRegularIcon />}
          errorToMessage={errorToMessage}
          onPress={() => delay(1500)}
        >
          <ResumeOptions />
        </ActionSplitButton>
      </Story.Section>

      <Story.Section title="Rejects">
        <ActionSplitButton
          expectedDurationMs={1000}
          menuLabel="Resume options, rejects"
          defaultValue="terminal"
          icon={<PlayRegularIcon />}
          errorToMessage={errorToMessage}
          onPress={() =>
            rejectAfter(
              1500,
              "A tmux session for this branch is still running: attach to it instead.",
            )
          }
        >
          <ResumeOptions />
        </ActionSplitButton>
      </Story.Section>

      <Story.Section title="Filled, without an icon">
        <ActionSplitButton
          expectedDurationMs={1000}
          variant="filled"
          menuLabel="Resume options, filled"
          defaultValue="terminal"
          errorToMessage={errorToMessage}
          onPress={() => delay(1500)}
        >
          <ResumeOptions />
        </ActionSplitButton>
      </Story.Section>

      <Story.Section withSurface title="Flat error message inside a surface">
        <ActionSplitButton
          expectedDurationMs={1000}
          menuLabel="Resume options, flat error"
          defaultValue="terminal"
          errorMessageVariant="flat"
          errorToMessage={errorToMessage}
          onPress={() => rejectAfter(1500, "Simulated failure")}
        >
          <ResumeOptions />
        </ActionSplitButton>
      </Story.Section>
    </Story>
  ),
  // Ends with every rejecting action failed, its message under the group.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const name of [
      "Resume options, rejects",
      "Resume options, flat error",
    ]) {
      for (const group of canvas.getAllByRole("group", { name })) {
        // Not `userEvent`, which would leave a focus ring on the last one.
        within(group).getByRole("button", { name: "Resume" }).click();
      }
    }
    for (const message of [/^A tmux session/, "Simulated failure"]) {
      await waitFor(
        () => expect(canvas.getAllByText(message)).toHaveLength(2),
        { timeout: 5000 },
      );
    }
    // The ring closes before the failure icon takes its place.
    await waitFor(() =>
      expect(
        canvas.queryAllByRole("progressbar", { hidden: true }),
      ).toHaveLength(0),
    );
    finishAnimations();
  },
};

interface ResumeDemoProps {
  menuLabel: string;
  rejectWith?: string;
}

function ResumeDemo({ menuLabel, rejectWith }: ResumeDemoProps): ReactNode {
  const [lastAction, setLastAction] = useState("none");
  return (
    <View className="gap-m items-start">
      <ActionSplitButton
        expectedDurationMs={100}
        menuLabel={menuLabel}
        defaultValue="terminal"
        icon={<PlayRegularIcon />}
        errorToMessage={errorToMessage}
        onPress={async (value) => {
          await delay(300);
          setLastAction(value);
          if (rejectWith) throw new Error(rejectWith);
        }}
      >
        <ResumeOptions />
      </ActionSplitButton>
      <Text>{`${menuLabel}, last action: ${lastAction}`}</Text>
    </View>
  );
}

export const ActionSplitButtonTestsStory: ThisStory = {
  name: "ActionSplitButton Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Resolves">
        <ResumeDemo menuLabel="Resolving options" />
      </Story.Section>
      <Story.Section title="Rejects">
        <ResumeDemo
          menuLabel="Rejecting options"
          rejectWith="A tmux session is still running: attach to it instead."
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // Picking an option selects it without running it; the main button then
    // runs it with its value, and the caret waits for the promise.
    const resolving = canvas.getByRole("group", { name: "Resolving options" });
    const resolvingCaret = within(resolving).getByRole("button", {
      name: "Resolving options",
    });
    await userEvent.click(resolvingCaret);
    const menu = await screen.findByRole("menu", { name: "Resolving options" });
    await userEvent.click(
      within(menu).getByRole("menuitemradio", { name: /Resume in a browser/ }),
    );
    await waitFor(() =>
      expect(screen.queryByRole("menu")).not.toBeInTheDocument(),
    );
    await expect(
      canvas.getByText("Resolving options, last action: none"),
    ).toBeInTheDocument();

    await userEvent.click(
      within(resolving).getByRole("button", { name: "Resume in a browser" }),
    );
    await waitFor(() => expect(resolvingCaret).toBeDisabled());
    await expect(
      await canvas.findByText("Resolving options, last action: browser"),
    ).toBeInTheDocument();

    // A rejection is rendered under the group, as ActionButton does.
    const rejecting = canvas.getByRole("group", { name: "Rejecting options" });
    const rejectingCaret = within(rejecting).getByRole("button", {
      name: "Rejecting options",
    });
    await userEvent.click(
      within(rejecting).getByRole("button", { name: "Resume" }),
    );
    await waitFor(() => expect(rejectingCaret).toBeDisabled());
    await expect(
      await canvas.findByText(
        "A tmux session is still running: attach to it instead.",
      ),
    ).toBeInTheDocument();
    await expect(
      canvas.getByText("Rejecting options, last action: terminal"),
    ).toBeInTheDocument();
  },
};
