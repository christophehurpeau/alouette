import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { Button } from "../actions/Button";
import { ConfirmationMessage } from "../feedback/Message";
import { InputText } from "../inputs/InputText";
import { TextArea } from "../inputs/TextArea";
import { Text } from "../primitives/Text";
import { View } from "../primitives/View";
import { Story } from "../story-components/Story";
import { Form, FormValidationError } from "./Form";
import { FormField } from "./FormField";
import { FormSubmitButton } from "./FormSubmitButton";

interface NewsletterValues {
  email: string;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function errorToMessage(error: unknown): string {
  if (error instanceof FormValidationError) {
    return "Please fix the errors above.";
  }
  return error instanceof Error ? error.message : "Something went wrong.";
}

function FormSubmitButtonDemo(): ReactNode {
  const [submitted, setSubmitted] = useState(false);

  return (
    <>
      <Form<NewsletterValues>
        defaultValues={{ email: "" }}
        render={({ control, submit }) => (
          <View className="gap-l">
            <FormField
              control={control}
              name="email"
              label="Email"
              required="Email is required."
              render={({ field, labelId, describedBy, invalid, required }) => (
                <InputText
                  ref={field.ref}
                  mode="email"
                  value={field.value}
                  aria-labelledby={labelId}
                  aria-describedby={describedBy}
                  aria-required={required}
                  invalid={invalid}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
            <FormSubmitButton
              expectedDurationMs={1000}
              label="Subscribe"
              errorToMessage={errorToMessage}
              onPress={submit}
            />
          </View>
        )}
        onSubmit={async () => {
          await delay(300);
          setSubmitted(true);
        }}
      />
      {submitted ? (
        <ConfirmationMessage>Subscribed.</ConfirmationMessage>
      ) : null}
    </>
  );
}

interface MessageValues {
  message: string;
}

const ignoreShownRejection = (): void => {};

function SubmittedElsewhereDemo(): ReactNode {
  const [sentCount, setSentCount] = useState(0);

  return (
    <Form<MessageValues>
      defaultValues={{ message: "" }}
      render={({ control, submit }) => (
        <View className="gap-l">
          <FormField
            control={control}
            name="message"
            label="Message"
            required="Write a message."
            render={({ field, labelId, describedBy, invalid, required }) => (
              <TextArea
                ref={field.ref}
                value={field.value}
                aria-labelledby={labelId}
                aria-describedby={describedBy}
                aria-required={required}
                invalid={invalid}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          <View className="flex-row justify-end gap-xs">
            <Button
              accent="neutral"
              text="Submit from elsewhere"
              onPress={() => {
                // The FormSubmitButton shows the failure.
                submit().catch(ignoreShownRejection);
              }}
            />
            <FormSubmitButton
              expectedDurationMs={1000}
              label="Send"
              errorToMessage={errorToMessage}
              onPress={submit}
            />
          </View>
          <Text>{`Sent: ${sentCount}`}</Text>
        </View>
      )}
      onSubmit={async () => {
        await delay(300);
        setSentCount((count) => count + 1);
      }}
    />
  );
}

type ThisStory = StoryObj<typeof FormSubmitButtonDemo>;

export default {
  title: "alouette/Forms/FormSubmitButton",
  component: FormSubmitButton,
  parameters: {
    componentSubtitle:
      "Submit button for a <Form>. Shares ActionButton's loading, success and failure states. Validation that finishes within the current microtask queue does not show a loader.",
  },
} satisfies Meta<typeof FormSubmitButtonDemo>;

export const FormSubmitButtonStory: ThisStory = {
  name: "FormSubmitButton",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="Disabled and showing a loading state while onSubmit is pending">
        <FormSubmitButtonDemo />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const emailInput = canvas.getByLabelText("Email");
    const submitButton = canvas.getByRole("button", { name: "Subscribe" });

    await userEvent.type(emailInput, "ada@example.com");
    await userEvent.click(submitButton);

    await waitFor(async () => {
      await expect(canvas.getByText("Subscribe")).toHaveAttribute(
        "aria-disabled",
        "true",
      );
    });

    await waitFor(
      async () => {
        await expect(canvas.getByText("Subscribed.")).toBeVisible();
      },
      { timeout: 2000 },
    );
  },
};

export const SubmittedElsewhereStory: ThisStory = {
  name: "Submitted from elsewhere",
  render: () => (
    <Story
      noDarkMode
      documentation="A submission the app starts by calling submit (here another button, as a key in a field or a menu item would) shows on the FormSubmitButton as its own, without its onPress being called. A second call while it is pending submits nothing."
    >
      <SubmittedElsewhereDemo />
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByLabelText("Message");
    const elsewhere = canvas.getByRole("button", {
      name: "Submit from elsewhere",
    });

    await userEvent.click(elsewhere);
    await waitFor(async () => {
      await expect(
        canvas.getByText("Please fix the errors above."),
      ).toBeVisible();
    });

    await userEvent.type(field, "hello");
    await userEvent.click(elsewhere);
    await userEvent.click(elsewhere);
    await waitFor(async () => {
      await expect(canvas.getByText("Send")).toHaveAttribute(
        "aria-disabled",
        "true",
      );
    });
    await waitFor(
      async () => {
        await expect(canvas.getByText("Sent: 1")).toBeVisible();
      },
      { timeout: 2000 },
    );
  },
};
