import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyRegularIcon } from "alouette-icons/phosphor-icons/Copy";
import {
  LinkDuotoneIcon,
  LinkRegularIcon,
} from "alouette-icons/phosphor-icons/Link";
import type { ReactNode } from "react";
import { Code } from "../data/Code";
import { CodeBlock } from "../data/CodeBlock";
import { InputText } from "../inputs/InputText";
import { View } from "../primitives/View";
import { Story, neutralAndAccents } from "../story-components/Story";
import {
  ButtonPressable,
  type ButtonPressableProps,
  type ButtonState,
} from "./Button";
import { CopyButton } from "./CopyButton";
import { IconButton, type IconButtonProps } from "./IconButton";
import { settledDisplayDurationMs } from "./usePressAsync";

type ThisStory = StoryObj<typeof CopyButton>;

export default {
  title: "alouette/Actions/CopyButton",
  component: CopyButton,
  parameters: {
    componentSubtitle:
      "Copies a value to the clipboard and confirms it in the button",
    docs: {
      description: {
        component: `An \`IconButton\` by default, a \`Button\` when given a \`text\`. It takes the \`variant\`, \`accent\`, \`size\` and \`disabledReason\` of the one it renders.

The confirmation is the success state of the button, for as long as an \`ActionButton\` shows its own. The button keeps its width, and the outcome is announced politely. \`copiedLabel\` and \`failedLabel\` translate it.

A \`value\` built or fetched on press is a function. A promise shows the spinner.

A failed copy shows the failed state and calls \`onCopyError\`. Without a handler, the error is left as an unhandled rejection.

### Usage
~~~tsx
<CopyButton value={apiKey} aria-label="Copy the API key" />
<CopyButton value={url} text="Copy link" />
<CopyButton value={async () => createShareLink(id)} text="Copy link" />
~~~`,
      },
    },
  },
} satisfies Meta<typeof CopyButton>;

export const PreviewCopyButtonStory: ThisStory = {
  name: "CopyButton Preview",
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { value: "alouette", "aria-label": "Copy the project name" },
  render: (args) => <CopyButton {...args} />,
};

interface ForcedOutcomeProps {
  state: ButtonState;
  variant?: IconButtonProps["variant"] & ButtonPressableProps["variant"];
}

// The outcome a CopyButton shows after a press, held still for the snapshot.
function ForcedOutcome({ state, variant }: ForcedOutcomeProps): ReactNode {
  const label = state === "success" ? "Copied" : "Copy link";
  return (
    <>
      <IconButton
        icon={<CopyRegularIcon />}
        state={state}
        variant={variant}
        aria-label={label}
      />
      <ButtonPressable
        icon={<CopyRegularIcon />}
        text="Copy link"
        successText="Copied"
        state={state}
        variant={variant}
        aria-label={label}
      />
    </>
  );
}

export const CopyButtonVariantsStory: ThisStory = {
  name: "CopyButton Variants",
  render: () => (
    <Story>
      <Story.Section title="Icon only">
        <View className="flex-row flex-wrap items-center gap-xs">
          <CopyButton value="alouette" />
          <CopyButton variant="filled" value="alouette" />
          <CopyButton variant="soft" value="alouette" />
        </View>
      </Story.Section>
      <Story.Section title="With a text">
        <View className="flex-row flex-wrap items-center gap-xs">
          <CopyButton text="Copy link" value="alouette" />
          <CopyButton variant="filled" text="Copy link" value="alouette" />
          <CopyButton variant="outlined" text="Copy link" value="alouette" />
          <CopyButton variant="soft" text="Copy link" value="alouette" />
        </View>
      </Story.Section>
      <Story.Section title="Copied">
        <View className="flex-row flex-wrap items-center gap-xs">
          <ForcedOutcome state="success" />
          <ForcedOutcome state="success" variant="filled" />
          <ForcedOutcome state="success" variant="soft" />
        </View>
      </Story.Section>
      <Story.Section title="Failed">
        <View className="flex-row flex-wrap items-center gap-xs">
          <ForcedOutcome state="failed" />
          <ForcedOutcome state="failed" variant="filled" />
          <ForcedOutcome state="failed" variant="soft" />
        </View>
      </Story.Section>
      <Story.Section title="Value being fetched">
        <View className="flex-row flex-wrap items-center gap-xs">
          <ForcedOutcome state="loading" />
        </View>
      </Story.Section>
      <Story.Section title="Accents">
        <View className="flex-row flex-wrap items-center gap-xs">
          {neutralAndAccents.map((accent) => (
            <CopyButton
              key={accent}
              accent={accent}
              text="Copy link"
              value="alouette"
            />
          ))}
        </View>
        <View className="flex-row flex-wrap items-center gap-xs">
          {neutralAndAccents.map((accent) => (
            <CopyButton key={accent} accent={accent} value="alouette" />
          ))}
        </View>
      </Story.Section>
      <Story.Section title="Sizes">
        <View className="flex-row flex-wrap items-center gap-xs">
          <CopyButton size="sm" value="alouette" />
          <CopyButton size="md" value="alouette" />
          <CopyButton size="sm" text="Copy link" value="alouette" />
          <CopyButton size="md" text="Copy link" value="alouette" />
          <CopyButton size="lg" text="Copy link" value="alouette" />
        </View>
        <View className="flex-row flex-wrap items-center gap-xs">
          <ButtonPressable
            size="sm"
            icon={<CopyRegularIcon />}
            text="Copy link"
            successText="Copied"
            state="success"
            aria-label="Copied"
          />
          <ButtonPressable
            size="lg"
            icon={<CopyRegularIcon />}
            text="Copy link"
            successText="Copied"
            state="success"
            aria-label="Copied"
          />
        </View>
      </Story.Section>
      <Story.Section title="Hover, focus, press">
        <View className="flex-row flex-wrap items-center gap-xs">
          <CopyButton forceStyle="hover" value="alouette" />
          <CopyButton forceStyle="focus" value="alouette" />
          <CopyButton forceStyle="press" value="alouette" />
          <CopyButton forceStyle="hover" text="Copy link" value="alouette" />
          <CopyButton forceStyle="focus" text="Copy link" value="alouette" />
          <CopyButton forceStyle="press" text="Copy link" value="alouette" />
        </View>
      </Story.Section>
      <Story.Section title="Disabled">
        <View className="flex-row flex-wrap items-center gap-xs">
          <CopyButton disabled value="alouette" />
          <CopyButton
            text="Copy link"
            value="alouette"
            disabledReason="The project has no public page yet"
          />
        </View>
      </Story.Section>
      <Story.Section title="Icon override">
        <View className="flex-row">
          <CopyButton
            icon={<LinkRegularIcon />}
            activeIcon={<LinkDuotoneIcon />}
            text="Copy link"
            value="alouette"
          />
        </View>
      </Story.Section>
      <Story.Section title="Confirmation longer than the label">
        <View className="flex-row flex-wrap items-center gap-xs">
          <CopyButton
            text="Copy"
            copiedLabel="Copied to the clipboard"
            value="alouette"
          />
          <ButtonPressable
            icon={<CopyRegularIcon />}
            text="Copy"
            successText="Copied to the clipboard"
            state="success"
            aria-label="Copied to the clipboard"
          />
        </View>
      </Story.Section>
      <Story.Section title="Label longer than its frame">
        <View className="w-[320px] items-start gap-xs">
          <CopyButton
            text="Copy the invitation link of the organization"
            value="alouette"
          />
          <ButtonPressable
            icon={<CopyRegularIcon />}
            text="Copy the invitation link of the organization"
            successText="Copied"
            state="success"
            aria-label="Copied"
          />
        </View>
      </Story.Section>
      <Story.Section withSurface title="Beside a value">
        <View className="flex-row items-center gap-xs">
          <Code>alouette/website</Code>
          <CopyButton
            variant="soft"
            size="sm"
            aria-label="Copy the repository name"
            value="alouette/website"
          />
        </View>
        <View className="w-[320px] flex-row items-center gap-xs">
          <Code numberOfLines={1} className="min-w-0 shrink">
            octo-org/a-repository-with-a-name-longer-than-its-row
          </Code>
          <CopyButton
            variant="soft"
            size="sm"
            aria-label="Copy the long repository name"
            value="octo-org/a-repository-with-a-name-longer-than-its-row"
          />
        </View>
      </Story.Section>
      <Story.Section title="In a field">
        <InputText
          readOnly
          className="max-w-[380px]"
          aria-label="Share link"
          value="https://example.com/alouette"
          endSlot={
            <CopyButton
              variant="soft"
              size="sm"
              aria-label="Copy the share link"
              value="https://example.com/alouette"
            />
          }
        />
      </Story.Section>
      <Story.Section title="Beside a code block">
        <View className="max-w-[460px] flex-row items-center gap-xs">
          <CodeBlock className="min-w-0 flex-1">pnpm add alouette</CodeBlock>
          <CopyButton
            accent="neutral"
            aria-label="Copy the command"
            value="pnpm add alouette"
          />
        </View>
      </Story.Section>
    </Story>
  ),
};

export const CopyButtonCopyTestsStory: ThisStory = {
  name: "CopyButton Copy Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Copies">
        <View className="flex-row items-center gap-xs">
          <CopyButton value="ak_4f1c9a" aria-label="Copy the API key" />
          <CopyButton value={() => "alouette/website"} text="Copy" />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const writeText = spyOn(
      window.navigator.clipboard,
      "writeText",
    ).mockResolvedValue(undefined);
    const iconButton = canvas.getByRole("button", { name: "Copy the API key" });
    const textButton = canvas.getByRole("button", { name: "Copy" });
    const [iconStatus, textStatus] = canvas.getAllByRole("status");

    for (const button of [iconButton, textButton]) {
      await expect(
        button.getBoundingClientRect().height,
      ).toBeGreaterThanOrEqual(44);
    }

    await userEvent.tab();
    await expect(iconButton).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(writeText).toHaveBeenLastCalledWith("ak_4f1c9a");
    await waitFor(() => expect(iconButton).toHaveAccessibleName("Copied"));
    await expect(iconStatus).toHaveTextContent("Copied");
    await expect(iconButton).toHaveFocus();

    const widthAtRest = textButton.getBoundingClientRect().width;
    await userEvent.click(textButton);
    await expect(writeText).toHaveBeenLastCalledWith("alouette/website");
    await waitFor(() => expect(textButton).toHaveAccessibleName("Copied"));
    await expect(textStatus).toHaveTextContent("Copied");
    await expect(textButton).toHaveAttribute("aria-busy", "false");
    await expect(textButton.getBoundingClientRect().width).toBe(widthAtRest);

    await waitFor(
      async () => {
        await expect(iconButton).toHaveAccessibleName("Copy the API key");
        await expect(textButton).toHaveAccessibleName("Copy");
      },
      { timeout: settledDisplayDurationMs + 1000 },
    );
    await expect(iconStatus).toBeEmptyDOMElement();
    await expect(textStatus).toBeEmptyDOMElement();
  },
};

export const CopyButtonFetchedValueTestsStory: ThisStory = {
  name: "CopyButton Fetched Value Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Value fetched on press">
        <View className="flex-row">
          <CopyButton
            text="Copy link"
            value={() =>
              new Promise((resolve) => {
                setTimeout(() => {
                  resolve("https://example.com/alouette");
                }, 300);
              })
            }
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const write = spyOn(window.navigator.clipboard, "write").mockResolvedValue(
      undefined,
    );
    const button = canvas.getByRole("button", { name: "Copy link" });

    await userEvent.click(button);
    // Within the press, before the value has arrived.
    await expect(write).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(button).toHaveAttribute("aria-busy", "true"));
    await waitFor(() => expect(button).toHaveAccessibleName("Copied"));
    const item = write.mock.lastCall?.[0][0];
    const blob = await item?.getType("text/plain");
    await expect(await blob?.text()).toBe("https://example.com/alouette");
  },
};

export const CopyButtonFailureTestsStory: ThisStory = {
  name: "CopyButton Failure Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  args: { onCopyError: fn() },
  render: (args) => (
    <Story noDarkMode>
      <Story.Section title="Refused by the browser">
        <View className="flex-row">
          <CopyButton
            text="Copy link"
            value="alouette"
            onCopyError={args.onCopyError}
          />
        </View>
      </Story.Section>
    </Story>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const error = new DOMException("Denied", "NotAllowedError");
    const writeText = spyOn(window.navigator.clipboard, "writeText")
      .mockRejectedValueOnce(error)
      .mockResolvedValue(undefined);
    const button = canvas.getByRole("button", { name: "Copy link" });

    await userEvent.click(button);
    await waitFor(() =>
      expect(canvas.getByRole("status")).toHaveTextContent("Copy failed"),
    );
    await expect(args.onCopyError).toHaveBeenCalledWith(error);
    await expect(button).toHaveAccessibleName("Copy link");

    await userEvent.click(button);
    await expect(writeText).toHaveBeenCalledTimes(2);
    await waitFor(() => expect(button).toHaveAccessibleName("Copied"));
    await expect(canvas.getByRole("status")).toHaveTextContent("Copied");
  },
};
