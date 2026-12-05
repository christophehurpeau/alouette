import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckRegularIcon } from "alouette-icons/phosphor-icons/Check";
import { type ReactNode, useRef, useState } from "react";
import type { TextInputKeyPressEvent } from "react-native";
import { TextArea } from "../inputs/TextArea";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { ActionButton, type ActionButtonHandle } from "./ActionButton";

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

// On web the event is react-native-web's, whose `nativeEvent` is the DOM
// keyboard event; react-native's type only declares `key`.
const isModEnter = ({ nativeEvent }: TextInputKeyPressEvent): boolean =>
  nativeEvent.key === "Enter" &&
  (("metaKey" in nativeEvent && nativeEvent.metaKey === true) ||
    ("ctrlKey" in nativeEvent && nativeEvent.ctrlKey === true));

function PressFromShortcut(): ReactNode {
  const sendRef = useRef<ActionButtonHandle>(null);
  const [message, setMessage] = useState("");
  return (
    <View className="gap-sm">
      <TextArea
        aria-label="Message"
        value={message}
        placeholder="⌘↵ sends"
        onChangeText={setMessage}
        onKeyPress={(event) => {
          if (!isModEnter(event)) return;
          event.preventDefault();
          sendRef.current?.press();
        }}
      />
      <View className="flex-row justify-end">
        <ActionButton
          pressRef={sendRef}
          expectedDurationMs={1000}
          text="Send"
          disabled={message.trim() === ""}
          errorToMessage={(error) =>
            error instanceof Error ? error.message : "Unknown error"
          }
          onPress={() => delay(1500)}
        />
      </View>
    </View>
  );
}

export const ActionButtonPressRefStory: ThisStory = {
  name: "ActionButton pressed from a shortcut",
  render: () => (
    <Story
      noDarkMode
      documentation="`pressRef` runs the action through the button, so a keyboard shortcut shows the same spinner and failure message as a press, and is ignored while the button is disabled or pending. Type a message, then ⌘↵."
    >
      <PressFromShortcut />
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByLabelText("Message");
    const send = canvas.getByRole("button", { name: "Send" });

    await userEvent.click(field);
    await userEvent.keyboard("{Meta>}{Enter}{/Meta}");
    await expect(send).toHaveAttribute("aria-disabled", "true");
    await expect(field).toHaveValue("");

    await userEvent.type(field, "hello");
    await userEvent.keyboard("{Meta>}{Enter}{/Meta}");
    await expect(field).toHaveValue("hello");
    await waitFor(async () => {
      await expect(canvas.getByText("Send")).toHaveAttribute(
        "aria-disabled",
        "true",
      );
    });
  },
};
