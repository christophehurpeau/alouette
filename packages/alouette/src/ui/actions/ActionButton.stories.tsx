import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckRegularIcon } from "alouette-icons/phosphor-icons/Check";
import { type ReactNode, useRef, useState } from "react";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { ActionButton } from "./ActionButton";
import { Button } from "./Button";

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
  expectedDurationMs={1_000}
  errorToMessage={(error) =>
    error instanceof Error ? error.message : "Failed"
  }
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

const successIconOf = (button: HTMLElement): Element | null =>
  button.querySelector('[data-theme$="_success"]');

// The rows it adds show the success, so the button takes no outcome icon and
// the next press at once.
function LoadMoreList(): ReactNode {
  const [rowCount, setRowCount] = useState(2);
  return (
    <View className="gap-xs items-start">
      <Text>{`Rows: ${rowCount}`}</Text>
      <ActionButton
        accent="neutral"
        text="Load more"
        expectedDurationMs={100}
        outcomeOf={() => "neutral"}
        errorToMessage={(error) =>
          error instanceof Error ? error.message : "Unknown error"
        }
        onPress={async () => {
          await delay(300);
          setRowCount((previousCount) => previousCount + 2);
        }}
      />
    </View>
  );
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
  parameters: { reviewtools: { modes: ["light", "dark"] } },
  render: () => (
    <Story documentation="Click a button below to see it in action: the spinner replaces the icon while pending, re-presses are ignored while it runs, and a rejection flips the accent to danger.">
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

      <Story.Section title="No outcome icon (outcomeOf)">
        <LoadMoreList />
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

// A failure shows for a while under the button, which takes the next press at
// once: a retry is never ignored, and the focus stays on the button.
export const ActionButtonRetriesStory: ThisStory = {
  name: "ActionButton Retries",
  args: {
    onPress: fn(() => rejectAfter(300, "The server is unreachable")),
  },
  render: (args) => (
    <Story noDarkMode>
      <Story.Section title="Retry after a failure">
        <ActionButton
          text="Save"
          expectedDurationMs={100}
          errorToMessage={(error) =>
            error instanceof Error ? error.message : "Unknown error"
          }
          onPress={args.onPress}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Save" });

    button.focus();
    await userEvent.keyboard("{Enter}");
    await expect(
      await canvas.findByText("The server is unreachable"),
    ).toBeInTheDocument();
    await expect(button).toHaveAttribute("aria-busy", "false");
    await expect(button).not.toBeDisabled();
    await expect(button).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await expect(args.onPress).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "true"));
    await expect(button).toHaveFocus();
    // Settled before the story unmounts: a rejection after that is rethrown.
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "false"));
  },
};

// A quick action pressed twice runs once: the button ignores presses just after
// a success, still holding the focus, then runs again while the success shows.
export const ActionButtonDoublePressStory: ThisStory = {
  name: "ActionButton Double Press",
  args: {
    onPress: fn(() => delay(150)),
  },
  render: (args) => (
    <Story noDarkMode>
      <Story.Section title="Quick success">
        <ActionButton
          text="Create"
          expectedDurationMs={100}
          errorToMessage={() => "Unknown error"}
          onPress={args.onPress}
        />
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Create" });

    button.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "true"));
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "false"));
    await userEvent.keyboard("{Enter}");
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    await expect(button).toHaveFocus();

    await delay(600);
    await waitFor(() => expect(successIconOf(button)).not.toBeNull());
    await userEvent.keyboard("{Enter}");
    await expect(args.onPress).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "true"));
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "false"));
  },
};

export const ActionButtonLoadMoreStory: ThisStory = {
  name: "ActionButton Load More",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="No outcome icon">
        <LoadMoreList />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Load more" });

    await userEvent.click(button);
    await expect(await canvas.findByText("Rows: 4")).toBeInTheDocument();
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "false"));
    await expect(successIconOf(button)).toBeNull();

    await userEvent.click(button);
    await expect(await canvas.findByText("Rows: 6")).toBeInTheDocument();
  },
};

function FailsOnceActionButton(): ReactNode {
  const pressCount = useRef(0);
  return (
    <ActionButton
      text="Save"
      expectedDurationMs={100}
      errorToMessage={(error) =>
        error instanceof Error ? error.message : "Unknown error"
      }
      onPress={() => {
        pressCount.current += 1;
        return pressCount.current === 1
          ? rejectAfter(100, "The server is unreachable")
          : delay(1000);
      }}
    />
  );
}

// The failure unfolds under the button and folds away on the retry, with the
// collapse keyframes; with no failure, its live region is out of the flow.
export const ActionButtonErrorMotionStory: ThisStory = {
  name: "ActionButton Error Motion",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Fails, then retried">
        <FailsOnceActionButton />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Save" });
    const region = canvas.getByRole("alert");
    await expect(getComputedStyle(region).position).toBe("absolute");

    await userEvent.click(button);
    const message = await canvas.findByText("The server is unreachable");
    const frame = region.firstElementChild;
    if (!(frame instanceof HTMLElement)) {
      throw new TypeError("expected the message frame");
    }
    await expect(getComputedStyle(region).position).not.toBe("absolute");
    await expect(getComputedStyle(frame).animationName).toBe("collapse-in");

    // The retry clears the error: the message stays while it folds away.
    await userEvent.click(button);
    await expect(message).toBeInTheDocument();
    await expect(getComputedStyle(frame).animationName).toBe("collapse-out");
    await waitFor(() => expect(message).not.toBeInTheDocument(), {
      timeout: 2000,
    });
    await expect(getComputedStyle(region).position).toBe("absolute");
  },
};

// The outcome takes the place of the ring as it fades, zooming in; a button
// mounted with one shows it still.
export const ActionButtonOutcomeMotionStory: ThisStory = {
  name: "ActionButton Outcome Motion",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Quick success">
        <ActionButton
          text="Save"
          expectedDurationMs={100}
          errorToMessage={() => "Unknown error"}
          onPress={() => delay(100)}
        />
      </Story.Section>
      <Story.Section title="Mounted with an outcome">
        <Button text="Saved" state="success" />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const outcomeOf = (name: string): HTMLElement | null | undefined =>
      canvas
        .getByRole("button", { name })
        .querySelector('[data-theme$="_success"]')?.parentElement;

    await expect(getComputedStyle(outcomeOf("Saved")!).animationName).toBe(
      "none",
    );

    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await waitFor(
      async () => {
        await expect(outcomeOf("Save")).toBeTruthy();
      },
      { timeout: 2000 },
    );
    await expect(getComputedStyle(outcomeOf("Save")!).animationName).toBe(
      "zoom-in",
    );
  },
};
