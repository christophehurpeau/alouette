import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckRegularIcon } from "alouette-icons/phosphor-icons/Check";
import { Story } from "../story-components/Story";
import { ActionButton } from "./ActionButton";

type ThisStory = StoryObj<typeof ActionButton>;

export default {
  title: "alouette/Actions/ActionButton",
  component: ActionButton,
  parameters: {
    componentSubtitle:
      "A Button that runs a promise-returning onPress, showing a spinner while pending and flipping to the danger accent if it rejects",
    docs: {
      description: {
        component: `### Usage
~~~tsx
<ActionButton
  text="Save"
  onPress={async () => {
    await saveChanges();
  }}
/>
~~~`,
      },
    },
  },
} satisfies Meta<typeof ActionButton>;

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

export const ActionButtonPreviewStory: ThisStory = {
  name: "ActionButton Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: {
    text: "Save",
  },
  render: (args) => (
    <ActionButton
      {...args}
      icon={<CheckRegularIcon />}
      errorToMessage={(error) =>
        error instanceof Error ? error.message : "Unknown error"
      }
      onPress={() => delay(1500)}
    />
  ),
};

export const ActionButtonVariantsStory: ThisStory = {
  name: "ActionButton Variants",
  render: () => (
    <Story documentation="Click a button below to see it in action: the spinner replaces the icon while pending, re-presses are ignored until it settles, and a rejection flips the accent to danger.">
      <Story.Section title="Resolves">
        <ActionButton
          expectedDurationMs={1000}
          text="Save"
          errorToMessage={(error) =>
            error instanceof Error ? error.message : "Unknown error"
          }
          onPress={() => delay(1500)}
        />
      </Story.Section>

      <Story.Section title="Rejects">
        <ActionButton
          expectedDurationMs={1000}
          text="Save"
          errorToMessage={(error) =>
            error instanceof Error ? error.message : "Unknown error"
          }
          onPress={() => rejectAfter(1500, "Simulated failure")}
        />
      </Story.Section>

      <Story.Section title="Sizes">
        <ActionButton
          expectedDurationMs={1000}
          size="sm"
          text="Save"
          errorToMessage={(error) =>
            error instanceof Error ? error.message : "Unknown error"
          }
          onPress={() => delay(1500)}
        />
        <ActionButton
          expectedDurationMs={1000}
          size="md"
          text="Save"
          errorToMessage={(error) =>
            error instanceof Error ? error.message : "Unknown error"
          }
          onPress={() => delay(1500)}
        />
      </Story.Section>

      <Story.Section title="Variants">
        <ActionButton
          expectedDurationMs={1000}
          variant="outlined"
          text="Save"
          errorToMessage={(error) =>
            error instanceof Error ? error.message : "Unknown error"
          }
          onPress={() => delay(1500)}
        />
        <ActionButton
          expectedDurationMs={1000}
          variant="soft"
          text="Cancel"
          errorToMessage={(error) =>
            error instanceof Error ? error.message : "Unknown error"
          }
          onPress={() => delay(1500)}
        />
      </Story.Section>

      <Story.Section withSurface title="Flat error message inside a surface">
        <ActionButton
          expectedDurationMs={1000}
          text="Save"
          errorMessageVariant="flat"
          errorToMessage={(error) =>
            error instanceof Error ? error.message : "Unknown error"
          }
          onPress={() => rejectAfter(1500, "Simulated failure")}
        />
      </Story.Section>

      <Story.Section title="Disabled with a reason">
        <ActionButton
          expectedDurationMs={1000}
          text="Archive"
          disabledReason="A deployment of this project is still running"
          errorToMessage={(error) =>
            error instanceof Error ? error.message : "Unknown error"
          }
          onPress={() => {}}
        />
      </Story.Section>

      <Story.Section title="Synchronous onPress">
        <ActionButton
          expectedDurationMs={1000}
          text="Log"
          errorToMessage={(error) =>
            error instanceof Error ? error.message : "Unknown error"
          }
          onPress={() => {
            // oxlint-disable-next-line no-console
            console.log("Synchronous press, no loading state");
          }}
        />
      </Story.Section>
    </Story>
  ),
};

// The keyboard path: a disabled `<button>` would drop the focus to the body
// as soon as the promise starts.
export const ActionButtonKeepsFocusStory: ThisStory = {
  name: "ActionButton Keeps Focus",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Keyboard">
        <ActionButton
          text="Save"
          expectedDurationMs={1000}
          errorToMessage={String}
          onPress={() => delay(500)}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Save" });

    button.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "true"));
    await expect(button).toHaveFocus();
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "false"));
    await expect(button).toHaveFocus();
  },
};
