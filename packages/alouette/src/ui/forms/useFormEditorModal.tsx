import { type ReactNode, useState } from "react";
import type { Control, FieldValues } from "react-hook-form";
import type { Accent } from "../../core/AlouetteConfig";
import { DecisionBar } from "../actions/DecisionBar";
import { Modal, type ModalProps } from "../containers/Modal";
import { Form, type FormProps } from "./Form";
import { FormSubmitButton } from "./FormSubmitButton";

/**
 * The editor half of the public props of a component pairing a read-only
 * display with a modal form (FormEditableItem, FormEditableSection).
 */
export interface FormEditorProps<TFieldValues extends FieldValues> extends Omit<
  FormProps<TFieldValues>,
  "onSubmitError" | "render"
> {
  /** Heading of the editor modal. Defaults to the display's own heading. */
  title?: string;
  /** Size of the editor modal, as on `Modal`. Defaults to `md`. */
  size?: ModalProps["size"];
  /** Accessible name of the modal's close button. Defaults to "Close". */
  closeButtonAriaLabel?: string;
  /** Label of the button that closes the modal and drops the edit. */
  cancelLabel: string;
  /** Label of the submit button. The modal closes once `onSubmit` resolves. */
  submitLabel: string;
  /**
   * Words the failure shown under the submit button. `error instanceof
   * FormValidationError` tells invalid fields from a rejected `onSubmit`.
   */
  submitErrorToMessage: (error: unknown) => string;
  /**
   * The order of magnitude, in ms, the submission is expected to take on a fast
   * network (`100`, `1_000`, `10_000`…), which paces the submit button's
   * spinner.
   */
  submitExpectedDurationMs: number;
  /**
   * The fields, rendered as the modal body, bound to the modal Form's own
   * control. `requestSubmit` submits that Form, for a gesture besides its
   * button.
   */
  render: (params: {
    control: Control<TFieldValues>;
    requestSubmit: () => void;
  }) => ReactNode;
}

interface UseFormEditorModalParams<
  TFieldValues extends FieldValues,
> extends FormEditorProps<TFieldValues> {
  title: string;
  accent?: Accent;
}

export interface FormEditorModal {
  open: () => void;
  /** The mounted editor, or null while closed. Render it under the display. */
  editor: ReactNode;
}

/**
 * A modal owning its own Form, mounted only while editing, so it reseeds from
 * `defaultValues` on every open and cancelling is a plain unmount — the
 * surrounding screen's state is never touched by an abandoned edit, and nothing
 * has to be snapshotted and restored. The fields come through `render`, not
 * children, because they must bind to that inner Form's `control` rather than
 * the screen's.
 */
export function useFormEditorModal<TFieldValues extends FieldValues>({
  title,
  size,
  accent,
  closeButtonAriaLabel,
  cancelLabel,
  submitLabel,
  submitErrorToMessage,
  submitExpectedDurationMs,
  defaultValues,
  mode,
  onSubmit,
  render,
}: UseFormEditorModalParams<TFieldValues>): FormEditorModal {
  const [editing, setEditing] = useState(false);

  function open(): void {
    setEditing(true);
  }

  function close(): void {
    setEditing(false);
  }

  // Closing only once onSubmit resolves keeps the modal open on failure, where
  // FormSubmitButton shows the error. It cuts the button's success state short,
  // but the modal disappearing is the confirmation.
  const handleSubmit: FormProps<TFieldValues>["onSubmit"] = async (
    values,
    event,
  ) => {
    await onSubmit(values, event);
    setEditing(false);
  };

  return {
    open,
    editor: editing ? (
      <Form
        defaultValues={defaultValues}
        mode={mode}
        render={({ control, submit, requestSubmit, submission }) => (
          <Modal
            visible
            title={title}
            accent={accent}
            size={size}
            closeButtonAriaLabel={closeButtonAriaLabel}
            footer={
              <DecisionBar
                dismissText={cancelLabel}
                primary={
                  <FormSubmitButton
                    label={submitLabel}
                    submission={submission}
                    errorToMessage={submitErrorToMessage}
                    expectedDurationMs={submitExpectedDurationMs}
                    onPress={submit}
                  />
                }
                onDismiss={close}
              />
            }
            onClose={close}
          >
            {render({ control, requestSubmit })}
          </Modal>
        )}
        onSubmit={handleSubmit}
      />
    ) : null,
  };
}
