import { expect, userEvent, waitFor, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type ReactNode, useState } from "react";
import { ConfirmationMessage } from "../feedback/Message";
import { InputText } from "../inputs/InputText";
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
        render={({ control, submit, submission }) => (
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
              submission={submission}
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

interface RedeemValues {
  code: string;
}

function SubmittedFromFieldDemo(): ReactNode {
  const [redeemedCount, setRedeemedCount] = useState(0);

  return (
    <Form<RedeemValues>
      defaultValues={{ code: "" }}
      render={({ control, submit, requestSubmit, submission }) => (
        <View className="gap-l">
          <FormField
            control={control}
            name="code"
            label="Code"
            required="Enter the code."
            render={({ field, labelId, describedBy, invalid, required }) => (
              <InputText
                ref={field.ref}
                value={field.value}
                aria-labelledby={labelId}
                aria-describedby={describedBy}
                aria-required={required}
                invalid={invalid}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                onSubmitEditing={requestSubmit}
              />
            )}
          />
          <FormSubmitButton
            expectedDurationMs={1000}
            label="Redeem"
            errorToMessage={errorToMessage}
            submission={submission}
            onPress={submit}
          />
          <Text>{`Redeemed: ${redeemedCount}`}</Text>
        </View>
      )}
      onSubmit={async () => {
        await delay(300);
        setRedeemedCount((count) => count + 1);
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

export const SubmittedFromFieldStory: ThisStory = {
  name: "Submitted from a field",
  render: () => (
    <Story noDarkMode>
      <Story.Section title="The return key submits, and the button shows it">
        <SubmittedFromFieldDemo />
      </Story.Section>
    </Story>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const codeInput = canvas.getByLabelText("Code");

    await userEvent.type(codeInput, "ALOUETTE{enter}{enter}");
    await waitFor(async () => {
      await expect(canvas.getByText("Redeem")).toHaveAttribute(
        "aria-disabled",
        "true",
      );
    });
    await waitFor(
      async () => {
        await expect(canvas.getByText("Redeemed: 1")).toBeVisible();
      },
      { timeout: 2000 },
    );

    await userEvent.clear(codeInput);
    await userEvent.type(codeInput, "{enter}");
    await waitFor(async () => {
      await expect(
        canvas.getByText("Please fix the errors above."),
      ).toBeVisible();
    });
    await expect(canvas.getByText("Redeemed: 1")).toBeVisible();
  },
};
