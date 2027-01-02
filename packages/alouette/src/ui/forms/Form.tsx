import { type ReactNode, useRef } from "react";
import {
  type Control,
  type DefaultValues,
  type FieldValues,
  FormProvider,
  type SubmitHandler,
  type UseFormProps,
  useForm,
} from "react-hook-form";
import type { ButtonState } from "../actions/Button";
import { usePressAsync } from "../actions/usePressAsync";

export class FormValidationError extends Error {
  constructor() {
    super("Form validation failed.");
    this.name = "FormValidationError";
  }
}

/**
 * Where the form's last submission stands, whatever started it. A
 * FormSubmitButton given it shows it.
 */
export interface FormSubmission {
  /** Loading while pending, then success or failed for a moment. */
  state: ButtonState | undefined;
  /** What the last submission rejected with, until the next one starts. */
  error: Error | null;
}

export interface FormProps<TFieldValues extends FieldValues> {
  /**
   * Initial value of each field. Read when the form mounts: a later change does
   * not reach the fields.
   */
  defaultValues: DefaultValues<TFieldValues>;
  /**
   * When the fields are validated, as react-hook-form's `mode`. Defaults to
   * `onTouched`: at the first blur, then on every change.
   */
  mode?: UseFormProps<TFieldValues>["mode"];
  /**
   * Called with the values once every field is valid. The submission is pending
   * until the promise it returns settles, and failed if it rejects.
   */
  onSubmit: SubmitHandler<TFieldValues>;
  /**
   * Also called with each rejection of a submission, `FormValidationError`
   * included (invalid fields, nothing submitted). `submission.error` holds it
   * with or without this handler.
   */
  onSubmitError?: (error: unknown) => void;
  /**
   * Renders the fields and the submit button. `control` goes to each
   * `FormField`; `submit` and `submission` to the `FormSubmitButton`, as its
   * `onPress` and `submission`.
   */
  render: (params: {
    control: Control<TFieldValues>;
    /** Starts a submission and returns it, for a caller acting on its outcome. */
    submit: () => Promise<void>;
    /**
     * Starts a submission and returns nothing, for a gesture besides the
     * button (a key in a field, a menu item): its outcome is `submission`'s.
     */
    requestSubmit: () => void;
    submission: FormSubmission;
  }) => ReactNode;
}

const noSubmission = Promise.resolve();

/**
 * Owns the react-hook-form instance and hands its `control` to `render`, so
 * every field below infers the form type from the control it is given and its
 * own value type from `name`, with no type argument per field.
 *
 * A submission starts from `submit()` or `requestSubmit()`, whether the
 * `FormSubmitButton` or a gesture of the app's own calls it. The form follows
 * each one and hands where it stands as `submission`, which the
 * `FormSubmitButton` shows. While one is pending, neither calls `onSubmit`
 * again, and `submit()` returns the pending one. It rejects with
 * `FormValidationError` when fields are invalid (nothing was submitted), so
 * `errorToMessage` can tell that apart from a genuine `onSubmit` failure. A
 * rejection reaches the caller of `submit()`, `submission.error`, and
 * `onSubmitError` when given.
 */
export function Form<TFieldValues extends FieldValues>({
  defaultValues,
  mode = "onTouched",
  onSubmit,
  onSubmitError,
  render,
}: FormProps<TFieldValues>): ReactNode {
  const form = useForm<TFieldValues>({ mode, defaultValues });
  const lastSubmissionRef = useRef(noSubmission);

  function startSubmission(): Promise<void> {
    // react-hook-form only broadcasts the updated field errors to
    // Controller subscribers in a final internal step *after* the onInvalid
    // callback resolves — throwing from inside onInvalid pre-empts that
    // broadcast, so field-level errors would never reach FormField/FormItem.
    // Record invalidity instead, and throw only once handleSubmit is done.
    let valid = true;
    const result = form
      .handleSubmit(onSubmit, () => {
        valid = false;
      })()
      .then(() => {
        if (!valid) throw new FormValidationError();
      });
    if (onSubmitError) result.catch(onSubmitError);
    lastSubmissionRef.current = result;
    return result;
  }

  const {
    buttonState,
    error,
    handlePress: startSubmissionUnlessPending,
  } = usePressAsync(startSubmission);

  function requestSubmit(): void {
    startSubmissionUnlessPending(undefined);
  }

  function submit(): Promise<void> {
    requestSubmit();
    return lastSubmissionRef.current;
  }

  // FormProvider stays so FormField can reach setFocus, and so app-level
  // components deep in the tree can still opt into useFormContext.
  return (
    <FormProvider {...form}>
      {render({
        control: form.control,
        submit,
        requestSubmit,
        submission: { state: buttonState, error },
      })}
    </FormProvider>
  );
}
