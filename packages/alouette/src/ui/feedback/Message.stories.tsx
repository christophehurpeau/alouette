import { expect, userEvent, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SwatchesRegularIcon } from "alouette-icons/phosphor-icons/Swatches";
import { type ReactNode, useState } from "react";
import { controlHeightsPx } from "../../controlSizes";
import { Button } from "../actions/Button";
import { DecisionBar } from "../actions/DecisionBar";
import { AccentScope } from "../containers/AccentScope";
import { PortalAccentScope } from "../containers/PortalAccentScope";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story, accentsWithoutNeutral } from "../story-components/Story";
import {
  ConfirmationMessage,
  ErrorMessage,
  InfoMessage,
  Message,
  WarningMessage,
} from "./Message";

type ThisStory = StoryObj<typeof Message>;

const SIZES = ["sm", "md", "lg"] as const;

export default {
  title: "alouette/Feedback/Message",
  component: Message,
  parameters: {
    componentSubtitle: "A versatile component for displaying feedback to users",
  },
  argTypes: {
    accent: {
      description: "The accent of the message",
      control: "select",
      options: accentsWithoutNeutral,
      table: { defaultValue: { summary: "info" } },
    },
    onDismiss: {
      description: "Callback function when dismiss button is clicked",
      control: "boolean",
    },
    children: {
      description: "The content of the message",
      control: "text",
    },
  },
} satisfies Meta<typeof Message>;

export const PreviewMessageStory: ThisStory = {
  parameters: {
    layout: "padded",
    chromatic: { disableSnapshot: true },
  },
  args: { accent: "info" },
  render: (args) => (
    <Message {...args} icon={<SwatchesRegularIcon />}>
      <Text>Example Message</Text>
    </Message>
  ),
};

// AccentScope renders a `display: contents` element on web, which has no box.
function laidOutBox(element: Element): Element {
  const child = element.firstElementChild;
  return getComputedStyle(element).display === "contents" && child
    ? laidOutBox(child)
    : element;
}

export const Variants: ThisStory = {
  render: () => (
    <Story>
      <Story.Section withSurface title="Defaults">
        <Message icon={<SwatchesRegularIcon />} accent="info">
          Example Message
        </Message>
        <Message
          icon={<SwatchesRegularIcon />}
          accent="info"
          dismissIconAriaLabel="Close message"
          onDismiss={() => {}}
        >
          Example Message with dismiss
        </Message>
      </Story.Section>

      <Story.Section withSurface title="Accents">
        {accentsWithoutNeutral.map((accent) => (
          <Message key={accent} icon={<SwatchesRegularIcon />} accent={accent}>
            {`${accent} message`}
          </Message>
        ))}
      </Story.Section>

      <Story.Section withSurface title="Sizes">
        {SIZES.map((size) => (
          <View key={size} className="gap-xs" aria-label={`${size} messages`}>
            <Message icon={<SwatchesRegularIcon />} accent="info" size={size}>
              {`Example ${size} Message`}
            </Message>
            <Message
              icon={<SwatchesRegularIcon />}
              accent="info"
              size={size}
              dismissIconAriaLabel="Close message"
              onDismiss={() => {}}
            >
              {`Example ${size} Message with dismiss`}
            </Message>
          </View>
        ))}
      </Story.Section>

      <Story.Section title="Elevation">
        <Story.SubSection title="surface (default), on the screen background">
          <InfoMessage>Raised above the page.</InfoMessage>
        </Story.SubSection>
        <Story.SubSection withSurface title="flat, inside a surface">
          <InfoMessage variant="flat">Info Message</InfoMessage>
          <ConfirmationMessage variant="flat">
            Success Message
          </ConfirmationMessage>
          <WarningMessage variant="flat">Warning Message</WarningMessage>
          <ErrorMessage variant="flat">Error Message</ErrorMessage>
        </Story.SubSection>
      </Story.Section>

      <Story.Section withSurface title="Accent Messages">
        <InfoMessage>Info Message</InfoMessage>
        <ConfirmationMessage>Success Message</ConfirmationMessage>
        <WarningMessage>Warning Message</WarningMessage>
        <ErrorMessage>Error Message</ErrorMessage>
      </Story.Section>

      <Story.Section withSurface title="Narrow container">
        {/* The content width of a 320px phone, the narrowest a banner meets:
            narrower, the 168px around an lg message's text break its words. */}
        <View className="w-[288px] gap-xs" aria-label="Narrow messages">
          {SIZES.map((size) => (
            <Message
              key={size}
              icon={<SwatchesRegularIcon />}
              accent="info"
              size={size}
              dismissIconAriaLabel="Close message"
              onDismiss={() => {}}
            >
              {`Narrow ${size} message with a long enough text to wrap`}
            </Message>
          ))}
        </View>
      </Story.Section>

      <Story.Section withSurface title="Actions">
        <WarningMessage
          actions={
            <DecisionBar
              primary={
                <Button
                  variant="filled"
                  accent="danger"
                  text="Delete"
                  onPress={() => {}}
                />
              }
              onDismiss={() => {}}
            />
          }
        >
          Deleting this project also deletes its 12 documents.
        </WarningMessage>
        <InfoMessage actions={<Button text="Review" onPress={() => {}} />}>
          A newer version is available.
        </InfoMessage>
        <WarningMessage
          actions={
            <DecisionBar
              dismissText="Discard my edits"
              primary={<Button text="Keep my edits" onPress={() => {}} />}
              onDismiss={() => {}}
            />
          }
        >
          The file changed since it was opened.
        </WarningMessage>
        <ErrorMessage actions={<Button text="Retry" onPress={() => {}} />}>
          The projects could not be loaded.
        </ErrorMessage>
      </Story.Section>

      <Story.Section withSurface title="Edge Cases">
        <Message icon={<SwatchesRegularIcon />} accent="info">
          Example Message with very very very very very very very very very very
          very very very very very very very very very very very very very long
          text
        </Message>

        <Message
          icon={<SwatchesRegularIcon />}
          accent="info"
          dismissIconAriaLabel="Close message"
          onDismiss={() => {}}
        >
          Dismissable Example Message with very very very very very very very
          very very very very very very very very very very very very very very
          very long text
        </Message>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement, globals }) => {
    const controlHeights =
      controlHeightsPx[
        globals.density === "compact" ? "compact" : "comfortable"
      ];

    // The dismiss button is a full control, yet the icon and the text alone
    // give a dismissible message its height. Not compared with the message
    // without the button: on a phone, only one of the two may wrap.
    for (const size of SIZES) {
      for (const group of within(canvasElement).getAllByLabelText(
        `${size} messages`,
      )) {
        const dismissible = group.lastElementChild;
        if (!dismissible) throw new Error("Expected a dismissible message");
        const frame = laidOutBox(dismissible);
        const icon = frame.querySelector("svg");
        const text = frame.querySelector("p");
        if (!icon || !text) throw new Error("Expected an icon and a text");
        const { paddingTop, paddingBottom } = getComputedStyle(frame);
        await expect(frame.getBoundingClientRect().height).toBeCloseTo(
          Number.parseFloat(paddingTop) +
            Math.max(
              icon.getBoundingClientRect().height,
              text.getBoundingClientRect().height,
            ) +
            Number.parseFloat(paddingBottom),
          1,
        );
        const dismiss = within(group).getByRole("button", {
          name: "Close message",
        });
        await expect(dismiss.getBoundingClientRect().height).toBe(
          controlHeights[size === "lg" ? "md" : "sm"],
        );
      }
    }

    // A wrapping text must not squeeze the leading icon below its size.
    // Story renders its children once per mode, hence getAll.
    for (const narrow of within(canvasElement).getAllByLabelText(
      "Narrow messages",
    )) {
      // Two svgs per message: the leading icon, then the dismiss icon.
      const [smIcon, , mdIcon, , lgIcon] = narrow.querySelectorAll("svg");
      if (!smIcon || !mdIcon || !lgIcon) {
        throw new Error("Expected a leading icon in each narrow message");
      }
      await expect(smIcon.getBoundingClientRect().width).toBe(20);
      await expect(mdIcon.getBoundingClientRect().width).toBe(24);
      await expect(lgIcon.getBoundingClientRect().width).toBe(28);

      // ...and the text must wrap rather than push the dismiss button out.
      for (const dismiss of narrow.querySelectorAll("button")) {
        await expect(dismiss.getBoundingClientRect().right).toBeLessThanOrEqual(
          narrow.getBoundingClientRect().right,
        );
      }
    }
  },
};

function SaveWithFailure(): ReactNode {
  const [failed, setFailed] = useState(false);
  return (
    <View className="gap-xs">
      <Button
        text="Save"
        onPress={() => {
          setFailed(true);
        }}
      />
      {failed ? <ErrorMessage role="alert">Saving failed.</ErrorMessage> : null}
    </View>
  );
}

export const MessageTestsStory: ThisStory = {
  name: "Message Tests",
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Live regions">
        <SaveWithFailure />
        <InfoMessage role="status">Draft saved.</InfoMessage>
      </Story.Section>
      <Story.Section title="Present from the first render">
        <WarningMessage>Your trial ends in 3 days.</WarningMessage>
      </Story.Section>
      <Story.Section title="Accent of the actions">
        <Button accent="neutral" text="Neutral" />
        <Button accent="danger" text="Danger" />
        <Button accent="brand" text="Brand" />
        <WarningMessage
          actions={
            <>
              <Button text="By default" />
              <Button accent="danger" text="Its own" />
              <AccentScope accent="danger">
                <Button text="Of a nearer scope" />
              </AccentScope>
              <PortalAccentScope>
                <Button text="In a portal" />
              </PortalAccentScope>
            </>
          }
        >
          Low disk space.
        </WarningMessage>
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // A failure appearing after an action is announced at once.
    await expect(canvas.queryByRole("alert")).toBe(null);
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    const alert = canvas.getByRole("alert");
    await expect(alert).toHaveTextContent("Saving failed.");
    await expect(alert).toHaveAttribute("aria-live", "assertive");

    const status = canvas.getByRole("status");
    await expect(status).toHaveTextContent("Draft saved.");
    await expect(status).toHaveAttribute("aria-live", "polite");

    // No role by default: a static message is read in the flow.
    const trial = canvas.getByText("Your trial ends in 3 days.");
    await expect(trial.closest("[aria-live]")).toBe(null);

    const colorOf = (name: string): string =>
      getComputedStyle(canvas.getByText(name)).color;
    await expect(colorOf("Neutral")).not.toBe(colorOf("Danger"));
    await expect(colorOf("By default")).toBe(colorOf("Neutral"));
    await expect(colorOf("Its own")).toBe(colorOf("Danger"));
    await expect(colorOf("Of a nearer scope")).toBe(colorOf("Danger"));
    await expect(colorOf("In a portal")).toBe(colorOf("Brand"));

    // The body is prose.
    await expect(trial.tagName).toBe("P");
  },
};
