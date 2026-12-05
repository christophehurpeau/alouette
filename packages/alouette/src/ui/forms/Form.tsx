import { type ReactNode, useCallback, useRef } from "react";
import {
  type Control,
  type DefaultValues,
  type FieldValues,
  FormProvider,
  type SubmitHandler,
  type UseFormProps,
  useForm,
} from "react-hook-form";
import {
  FormSubmissionContext,
  type FormSubmissionListener,
} from "./FormSubmissionContext";

export class FormValidationError extends Error {
  constructor() {
    super("Form validation failed.");
    this.name = "FormValidationError";
  }
}

export interface FormProps<TFieldValues extends FieldValues> {
  defaultValues: DefaultValues<TFieldValues>;
  mode?: UseFormProps<TFieldValues>["mode"];
  onSubmit: SubmitHandler<TFieldValues>;
  onSubmitError?: (error: unknown) => void;
  render: (params: {
    control: Control<TFieldValues>;
    submit: () => Promise<void>;
  }) => ReactNode;
}

/**
 * Owns the react-hook-form instance and hands its `control` to `render`, so
 * every field below infers TFieldValues from the control it is given and its
 * own value type from `name` — no type argument per field.
 *
 * submit() is the one way a submission starts — the FormSubmitButton press or
 * any call of the app's own (a key in a field, a menu item) — and every
 * FormSubmitButton of the form follows each one, whatever started it. While one is pending,
 * submit() returns it instead of submitting again. It rejects with
 * FormValidationError when fields are invalid (nothing was submitted), so
 * FormSubmitButton can tell that apart from a genuine onSubmit failure.
 * Without `onSubmitError`, an exception thrown from `onSubmit` is left to
 * propagate as a genuine unhandled rejection rather than being silently
 * logged — FormSubmitButton consumes it instead to drive its own
 * loading/success/failed state.
 */
export function Form<TFieldValues extends FieldValues>({
  defaultValues,
  mode = "onTouched",
  onSubmit,
  onSubmitError,
  render,
}: FormProps<TFieldValues>): ReactNode {
  const form = useForm<TFieldValues>({ mode, defaultValues });
  const listenersRef = useRef(new Set<FormSubmissionListener>());
  const subscribe = useCallback((listener: FormSubmissionListener) => {
    listenersRef.current.add(listener);
    return () => {
      listenersRef.current.delete(listener);
    };
  }, []);
  const pendingRef = useRef<Promise<void> | null>(null);

  function submit(): Promise<void> {
    if (pendingRef.current) return pendingRef.current;
    // react-hook-form only broadcasts the updated field errors to
    // Controller subscribers in a final internal step *after* the onInvalid
    // callback resolves — throwing from inside onInvalid pre-empts that
    // broadcast, so field-level errors would never reach FormField/FormItem.
    // Record invalidity instead, and throw only once handleSubmit is done.
    let valid = true;
    const handled = form.handleSubmit(onSubmit, () => {
      valid = false;
    })();
    const result = handled.then(() => {
      if (!valid) throw new FormValidationError();
    });
    pendingRef.current = result;
    // On `handled`, not `result`: a handler on `result` would mark its
    // rejection handled, and the one from onSubmit must stay unhandled when
    // nothing consumes it.
    const settle = (): void => {
      pendingRef.current = null;
    };
    handled.then(settle, settle);
    if (onSubmitError) result.catch(onSubmitError);
    for (const listener of listenersRef.current) listener(result);
    return result;
  }

  // FormProvider stays so FormField can reach setFocus, and so app-level
  // components deep in the tree can still opt into useFormContext.
  return (
    <FormProvider {...form}>
      <FormSubmissionContext value={{ subscribe }}>
        {render({ control: form.control, submit })}
      </FormSubmissionContext>
    </FormProvider>
  );
}
