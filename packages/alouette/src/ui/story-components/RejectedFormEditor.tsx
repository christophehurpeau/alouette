import type { ReactNode } from "react";
import type { Control, DefaultValues, FieldValues } from "react-hook-form";
import { DecisionBar } from "../actions/DecisionBar";
import { ModalPanel } from "../containers/Modal";
import { Form } from "../forms/Form";
import { FormSubmitButton } from "../forms/FormSubmitButton";

export interface RejectedFormEditorProps<TFieldValues extends FieldValues> {
  title: string;
  defaultValues: DefaultValues<TFieldValues>;
  render: (params: { control: Control<TFieldValues> }) => ReactNode;
}

/**
 * The dialog of `useFormEditorModal` after a submit the server rejected, in
 * flow: a snapshot never captures the portal of the open one.
 */
export function RejectedFormEditor<TFieldValues extends FieldValues>({
  title,
  defaultValues,
  render,
}: RejectedFormEditorProps<TFieldValues>): ReactNode {
  return (
    <Form<TFieldValues>
      defaultValues={defaultValues}
      render={({ control, submit }) => (
        <ModalPanel
          title={title}
          footer={
            <DecisionBar
              dismissText="Cancel"
              primary={
                <FormSubmitButton
                  label="Save"
                  submission={{
                    state: "failed",
                    error: new Error("The server rejected the change."),
                  }}
                  errorToMessage={(error) =>
                    error instanceof Error ? error.message : "Unknown error"
                  }
                  expectedDurationMs={1000}
                  onPress={submit}
                />
              }
              onDismiss={() => {}}
            />
          }
          onClose={() => {}}
        >
          {render({ control })}
        </ModalPanel>
      )}
      onSubmit={() => {}}
    />
  );
}
