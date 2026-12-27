import { expect, fn, spyOn, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { controlHeightsPx } from "../../controlSizes";
import { Button } from "../actions/Button";
import { Box } from "../containers/Box";
import { InputText } from "../inputs/InputText";
import { SectionTitle } from "../layout/SectionTitle";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { ErrorBoundary } from "./ErrorBoundary";
import { WarningMessage } from "./Message";

type ThisStory = StoryObj<typeof ErrorBoundary>;

class ExpectedStoryError extends Error {
  override name = "ExpectedStoryError";
}

export default {
  title: "alouette/Feedback/ErrorBoundary",
  component: ErrorBoundary,
  // React logs every error a boundary catches, from the first render on. Only
  // the ones these stories throw are dropped.
  beforeEach: () => {
    // oxlint-disable-next-line no-console
    const consoleError = console.error;
    const spy = spyOn(console, "error").mockImplementation(
      (...args: unknown[]) => {
        if (args.some((arg) => arg instanceof ExpectedStoryError)) return;
        consoleError(...args);
      },
    );
    return () => {
      spy.mockRestore();
    };
  },
  parameters: {
    componentSubtitle:
      "Shows an error state with a retry in place of content that failed to render.",
    docs: {
      description: {
        component: `### Composition
~~~tsx
<ErrorBoundary resetKeys={[pullRequestId]} onError={reportError}>
  <PullRequest id={pullRequestId} />
</ErrorBoundary>
~~~

- \`variant="region"\` (default) stands where a route's content would have been, \`"compact"\` inside a card
- The title is shown alone unless \`errorToMessage\` words the error
- \`resetKeys\` renders the children again when one of them changes
- It does not catch what an event handler or a promise throws: \`ActionButton\` and \`Form\` show those`,
      },
    },
  },
} satisfies Meta<typeof ErrorBoundary>;

function Crash(): never {
  throw new ExpectedStoryError("Cannot read properties of undefined");
}

export const PreviewErrorBoundaryStory: ThisStory = {
  name: "ErrorBoundary Preview",
  parameters: { layout: "padded", chromatic: { disableSnapshot: true } },
  render: ({ children, ...args }) => (
    <ErrorBoundary {...args}>
      <Crash />
    </ErrorBoundary>
  ),
};

export const VariantsErrorBoundaryStory: ThisStory = {
  name: "ErrorBoundary Variants",
  render: () => (
    <Story>
      <Story.Section title="Region">
        <ErrorBoundary>
          <Crash />
        </ErrorBoundary>
      </Story.Section>
      <Story.Section title="Region with an explanation">
        <ErrorBoundary
          title="This pull request could not be displayed"
          errorToMessage={() => "Its description uses a format we cannot read."}
          retryLabel="Reload"
        >
          <Crash />
        </ErrorBoundary>
      </Story.Section>
      <Story.Section title="Compact, in a card">
        <Box className="surface gap-sm">
          <SectionTitle level={3}>Checks</SectionTitle>
          <ErrorBoundary variant="compact">
            <Crash />
          </ErrorBoundary>
        </Box>
        <Box className="surface gap-sm">
          <SectionTitle level={3}>Reviewers</SectionTitle>
          <ErrorBoundary
            variant="compact"
            title="The reviewers could not be displayed"
            errorToMessage={() => "The list came back incomplete."}
          >
            <Crash />
          </ErrorBoundary>
        </Box>
      </Story.Section>
      <Story.Section title="Narrow, long content">
        <View className="w-[320px] max-w-full">
          <ErrorBoundary
            title="The conversation of this pull request could not be displayed"
            errorToMessage={() =>
              "One of its comments comes from an account that was removed from octo-org, and we cannot tell who wrote it."
            }
            retryLabel="Load the conversation without this comment"
          >
            <Crash />
          </ErrorBoundary>
        </View>
        <Box className="surface w-[320px] max-w-full">
          <ErrorBoundary
            variant="compact"
            title="The conversation of this pull request could not be displayed"
            errorToMessage={() =>
              "One of its comments comes from an account that was removed from octo-org, and we cannot tell who wrote it."
            }
            retryLabel="Load the conversation without this comment"
          >
            <Crash />
          </ErrorBoundary>
        </Box>
      </Story.Section>
      <Story.Section title="Custom fallback">
        <ErrorBoundary
          renderFallback={({ reset }) => (
            <WarningMessage
              role="alert"
              actions={
                <Button accent="neutral" text="Show the diff" onPress={reset} />
              }
            >
              This file is too large to be highlighted.
            </WarningMessage>
          )}
        >
          <Crash />
        </ErrorBoundary>
      </Story.Section>
      <Story.Section title="Nothing failed">
        <ErrorBoundary>
          <Text>12 checks passed</Text>
        </ErrorBoundary>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    for (const retryButton of canvas.getAllByRole("button")) {
      await expect(
        retryButton.getBoundingClientRect().height,
      ).toBeGreaterThanOrEqual(controlHeightsPx.comfortable.md);
    }

    // What was thrown is never shown as is.
    await expect(
      canvas.queryByText(/Cannot read properties/),
    ).not.toBeInTheDocument();
  },
};

// Its crash is in its own state, which a retry starts over.
function CommentList(): ReactNode {
  const [crashed, setCrashed] = useState(false);
  if (crashed) throw new ExpectedStoryError("comment.author is undefined");
  return (
    <Button
      text="Show 3 comments"
      onPress={() => {
        setCrashed(true);
      }}
    />
  );
}

export const RetryTestsErrorBoundaryStory: ThisStory = {
  name: "ErrorBoundary Retry Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onError: fn() },
  render: ({ onError }) => (
    <Story noDarkMode>
      <Story.Section title="Retry">
        <ErrorBoundary
          errorToMessage={() => "One of the comments has no author."}
          onError={onError}
        >
          <CommentList />
        </ErrorBoundary>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument();

    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "Show 3 comments" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Enter}");

    const alert = within(await canvas.findByRole("alert"));
    const title = alert.getByRole("heading", {
      name: "Something went wrong",
      level: 2,
    });
    await expect(
      alert.getByText("One of the comments has no author."),
    ).toBeVisible();

    await expect(args.onError).toHaveBeenCalledTimes(1);
    await expect(args.onError).toHaveBeenCalledWith(
      expect.any(ExpectedStoryError),
      expect.objectContaining({ componentStack: expect.stringMatching(/\S/) }),
    );

    // The pressed button is gone: the focus is on the title, a Tab away from
    // the retry.
    await expect(title).toHaveFocus();
    await userEvent.tab();
    await expect(
      alert.getByRole("button", { name: "Try again" }),
    ).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    const comments = await canvas.findByRole("button", {
      name: "Show 3 comments",
    });
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
    await expect(comments).not.toHaveFocus();
    await expect(args.onError).toHaveBeenCalledTimes(1);
  },
};

export const FailedRetryTestsErrorBoundaryStory: ThisStory = {
  name: "ErrorBoundary Failed Retry Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onError: fn() },
  render: ({ onError }) => (
    <Story noDarkMode>
      <Story.Section title="Failed retry">
        <ErrorBoundary onError={onError}>
          <Crash />
        </ErrorBoundary>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    // Failing as it mounts, it takes the focus from nothing.
    await expect(document.body).toHaveFocus();
    await expect(args.onError).toHaveBeenCalledTimes(1);

    await userEvent.click(canvas.getByRole("button", { name: "Try again" }));

    await expect(args.onError).toHaveBeenCalledTimes(2);
    await expect(
      canvas.getByRole("heading", { name: "Something went wrong" }),
    ).toHaveFocus();
    await expect(
      canvas.getByRole("button", { name: "Try again" }),
    ).toBeVisible();
  },
};

interface PullRequestTitleProps {
  id: number;
}

function PullRequestTitle({ id }: PullRequestTitleProps): ReactNode {
  if (id === 2) throw new ExpectedStoryError("pullRequest.title is undefined");
  return <Text>{`Pull request ${id} of alouette`}</Text>;
}

function PullRequestScreen(): ReactNode {
  const [id, setId] = useState(1);
  return (
    <View className="gap-m">
      <Button
        accent="neutral"
        text="Next pull request"
        onPress={() => {
          setId(id + 1);
        }}
      />
      <ErrorBoundary resetKeys={[id]}>
        <PullRequestTitle id={id} />
      </ErrorBoundary>
    </View>
  );
}

export const ResetKeysTestsErrorBoundaryStory: ThisStory = {
  name: "ErrorBoundary Reset Keys Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Reset keys">
        <PullRequestScreen />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole("button", { name: "Next pull request" });
    await expect(canvas.getByText("Pull request 1 of alouette")).toBeVisible();

    // The key that changes with the failing render does not reset it.
    await userEvent.click(next);
    await expect(await canvas.findByRole("alert")).toBeVisible();
    // The focus was outside of what failed.
    await expect(next).toHaveFocus();

    await userEvent.click(next);
    await expect(
      await canvas.findByText("Pull request 3 of alouette"),
    ).toBeVisible();
    await expect(canvas.queryByRole("alert")).not.toBeInTheDocument();
    await expect(next).toHaveFocus();
  },
};

function LabelFilter(): ReactNode {
  const [submitted, setSubmitted] = useState(false);
  if (submitted) throw new ExpectedStoryError("Invalid regular expression");
  return (
    <InputText
      aria-label="Filter labels"
      onSubmitEditing={() => {
        setSubmitted(true);
      }}
    />
  );
}

export const CompactFocusTestsErrorBoundaryStory: ThisStory = {
  name: "ErrorBoundary Compact Focus Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onError: fn() },
  render: ({ onError }) => (
    <Story noDarkMode>
      <Story.Section title="Compact">
        <Box className="surface">
          <ErrorBoundary variant="compact" onError={onError}>
            <LabelFilter />
          </ErrorBoundary>
        </Box>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    // The Enter that fails the field must not go on to press the retry.
    await userEvent.type(canvas.getByLabelText("Filter labels"), "[[{Enter}");

    const alert = within(await canvas.findByRole("alert"));
    await expect(alert.getByText("Something went wrong")).toHaveFocus();
    await expect(args.onError).toHaveBeenCalledTimes(1);

    await userEvent.tab();
    await expect(
      alert.getByRole("button", { name: "Try again" }),
    ).toHaveFocus();
  },
};
