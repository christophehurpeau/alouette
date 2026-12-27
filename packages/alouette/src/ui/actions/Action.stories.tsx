import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArchiveRegularIcon } from "alouette-icons/phosphor-icons/Archive";
import { ArrowClockwiseRegularIcon } from "alouette-icons/phosphor-icons/ArrowClockwise";
import type { ReactNode } from "react";
import { useState } from "react";
import { ErrorMessage } from "../feedback/Message";
import { InputText } from "../inputs/InputText";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { Action } from "./Action";
import { ActionErrorMessage } from "./ActionErrorMessage";
import { Button } from "./Button";
import { IconButton } from "./IconButton";
import { SplitButton } from "./SplitButton";
import { SplitButtonOption } from "./SplitButtonOption";
import { TooltipIconButton } from "./TooltipIconButton";
import { useAction } from "./useAction";

type ThisStory = StoryObj<typeof Action>;

export default {
  title: "alouette/Actions/Action",
  component: Action,
  parameters: {
    componentSubtitle:
      "Runs a promise for any pressable taking an action prop, and renders its rejection under it",
    docs: {
      description: {
        component: `### Usage
~~~tsx
<Action
  expectedDurationMs={1_000}
  errorToMessage={toMessage}
  onPress={() => rerequestReview(login)}
  render={(action) => (
    <IconButton
      action={action}
      icon={<ArrowClockwiseRegularIcon />}
      aria-label="Re-request a review"
    />
  )}
/>
~~~

Where the failure must read elsewhere than under the pressable, call the hook
and place the message yourself:

~~~tsx
const rerequest = useAction(() => rerequestReview(login), {
  expectedDurationMs: 1_000,
});

<IconButton action={rerequest} icon={<ArrowClockwiseRegularIcon />} aria-label="Re-request a review" />
<ActionErrorMessage action={rerequest} errorToMessage={toMessage} />
~~~

When the promise resolves with its refusals, \`outcomeOf\` reads the outcome from
the answer, and \`reset\` clears it once it is no longer true.`,
      },
    },
  },
} satisfies Meta<typeof Action>;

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

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

export const ActionPreviewStory: ThisStory = {
  name: "Action Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { expectedDurationMs: 1000 },
  render: (args) => (
    <Action
      {...args}
      errorToMessage={toMessage}
      render={(action) => (
        <IconButton
          action={action}
          icon={<ArrowClockwiseRegularIcon />}
          aria-label="Re-request a review"
        />
      )}
      onPress={() => delay(1500)}
    />
  ),
};

interface ReviewerRowProps {
  login: string;
}

function ReviewerRow({ login }: ReviewerRowProps): ReactNode {
  const rerequest = useAction(
    () => rejectAfter(500, `${login} cannot be requested for a review`),
    { expectedDurationMs: 1000 },
  );

  return (
    <View>
      <View className="flex-row items-center gap-xs">
        <Text className="flex-1">{login}</Text>
        <IconButton
          action={rerequest}
          icon={<ArrowClockwiseRegularIcon />}
          aria-label={`Re-request a review from ${login}`}
        />
      </View>
      <ActionErrorMessage action={rerequest} errorToMessage={toMessage} />
    </View>
  );
}

interface RenameAnswer {
  status: "conflict" | "invalid" | "saved";
}

function RenameRow({ status }: RenameAnswer): ReactNode {
  const [name, setName] = useState("main");
  const [refused, setRefused] = useState(false);
  const rename = useAction(
    async (): Promise<RenameAnswer> => {
      await delay(500);
      setRefused(status === "invalid");
      return { status };
    },
    {
      expectedDurationMs: 100,
      outcomeOf: (answer) => {
        if (answer.status === "conflict") return "neutral";
        return answer.status === "invalid" ? "failed" : "success";
      },
    },
  );

  return (
    <View className="gap-xs">
      <InputText
        aria-label="Branch name"
        value={name}
        onChangeText={(next) => {
          setName(next);
          setRefused(false);
          rename.reset();
        }}
      />
      <Button action={rename} text="Rename" />
      {refused ? <ErrorMessage>This name is taken</ErrorMessage> : null}
    </View>
  );
}

export const ActionVariantsStory: ThisStory = {
  name: "Action Variants",
  render: () => (
    <Story documentation="Press a button to run its promise: the spinner takes the icon's place while pending, presses are ignored until it settles, and a rejection is rendered as an alert.">
      <Story.Section title="IconButton, resolves">
        <Action
          expectedDurationMs={1000}
          errorToMessage={toMessage}
          render={(action) => (
            <IconButton
              action={action}
              icon={<ArrowClockwiseRegularIcon />}
              aria-label="Refresh"
            />
          )}
          onPress={() => delay(1500)}
        />
      </Story.Section>

      <Story.Section title="IconButton, rejects">
        <Action
          expectedDurationMs={1000}
          errorToMessage={toMessage}
          render={(action) => (
            <IconButton
              action={action}
              icon={<ArrowClockwiseRegularIcon />}
              aria-label="Refresh and fail"
            />
          )}
          onPress={() => rejectAfter(1500, "Simulated failure")}
        />
      </Story.Section>

      <Story.Section title="TooltipIconButton">
        <Action
          expectedDurationMs={1000}
          errorToMessage={toMessage}
          render={(action) => (
            <TooltipIconButton
              action={action}
              icon={<ArchiveRegularIcon />}
              aria-label="Archive"
            />
          )}
          onPress={() => delay(1500)}
        />
      </Story.Section>

      <Story.Section title="Button">
        <Action
          expectedDurationMs={1000}
          errorToMessage={toMessage}
          render={(action) => <Button action={action} text="Save" />}
          onPress={() => delay(1500)}
        />
      </Story.Section>

      <Story.Section title="SplitButton">
        <Action<string>
          expectedDurationMs={1000}
          errorToMessage={toMessage}
          render={(action) => (
            <SplitButton
              action={action}
              menuLabel="Merge method"
              defaultValue="squash"
            >
              <SplitButtonOption value="squash" label="Squash and merge" />
              <SplitButtonOption value="rebase" label="Rebase and merge" />
            </SplitButton>
          )}
          onPress={() => delay(1500)}
        />
      </Story.Section>

      <Story.Section withSurface title="Flat error message inside a surface">
        <Action
          expectedDurationMs={1000}
          errorToMessage={toMessage}
          errorMessageVariant="flat"
          render={(action) => (
            <IconButton
              action={action}
              icon={<ArrowClockwiseRegularIcon />}
              aria-label="Refresh and fail"
            />
          )}
          onPress={() => rejectAfter(1500, "Simulated failure")}
        />
      </Story.Section>

      <Story.Section title="Error placed by the caller (useAction)">
        <ReviewerRow login="octocat" />
      </Story.Section>

      <Story.Section title="Refusal read from the answer (outcomeOf)">
        <RenameRow status="invalid" />
      </Story.Section>

      <Story.Section title="Neutral answer (outcomeOf)">
        <RenameRow status="conflict" />
      </Story.Section>
    </Story>
  ),
};

export const ErrorPlacedByTheCaller: ThisStory = {
  render: () => (
    <Story noDarkMode>
      <Story.Section title="useAction + ActionErrorMessage">
        <ReviewerRow login="octocat" />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", {
      name: "Re-request a review from octocat",
    });

    await userEvent.click(button);
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "true"));
    await expect(
      await canvas.findByText("octocat cannot be requested for a review"),
    ).toBeInTheDocument();
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "octocat cannot be requested for a review",
    );
  },
};

// In the button's own ink, so no accent scope tells it apart; the button has no
// icon of its own, and the spinner is drawn with circles.
const failedIconOf = (button: HTMLElement): Element | null =>
  button.querySelector("svg path");

export const RefusalReadFromTheAnswer: ThisStory = {
  render: () => (
    <Story noDarkMode>
      <Story.Section title="outcomeOf + reset">
        <RenameRow status="invalid" />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button", { name: "Rename" });

    await userEvent.click(button);
    await expect(
      await canvas.findByText("This name is taken"),
    ).toBeInTheDocument();
    await waitFor(() => expect(failedIconOf(button)).not.toBeNull());

    await userEvent.type(canvas.getByLabelText("Branch name"), "-2");
    await expect(canvas.queryByText("This name is taken")).toBeNull();
    await waitFor(() => expect(failedIconOf(button)).toBeNull());
  },
};
