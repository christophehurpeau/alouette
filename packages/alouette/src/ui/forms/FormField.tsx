import type { ReactNode } from "react";
import {
  type Control,
  Controller,
  type ControllerRenderProps,
  type FieldError,
  type FieldPath,
  type FieldValues,
  type RegisterOptions,
  useFormContext,
} from "react-hook-form";
import { FormItem, type FormItemRenderParams } from "./FormItem";

export interface FormFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> {
  /** From <Form>'s render params. Infers the form type for `name`. */
  control: Control<TFieldValues>;
  /**
   * Path of the value in the form: `email`, `address.city`, `guests.0.name`.
   */
  name: TName;
  /**
   * Shown over the input. Pressing it focuses the input, through `field.ref`.
   */
  label: string;
  /**
   * Marks the field required and shows FormItem's marker. Pass true for no
   * message (left empty, the field still turns invalid, without a message
   * line), or any other ReactNode to use as the required-field error once the
   * field is left empty, unless `renderError` overrides it. react-hook-form's
   * own FieldError.message is always a plain string, so this is the only way to
   * get a richer, i18n'd required message without reaching for `renderError`.
   */
  required?: ReactNode;
  /**
   * A rule, or several by name, as react-hook-form's `validate`. Each one
   * returns the error message, `false` for an error without a message, `true`
   * or `undefined` when the value is valid.
   */
  validate?: RegisterOptions<TFieldValues, TName>["validate"];
  /**
   * Renders the error, in place of the message of `required` and `validate`.
   * Also called without an error, with `undefined`.
   */
  renderError?: (error: FieldError | undefined) => ReactNode;
  /**
   * Renders the input. `field` goes to its value, its handlers and its ref, the
   * other params to its ARIA state.
   */
  render: (
    params: FormItemRenderParams & {
      field: ControllerRenderProps<TFieldValues, TName>;
    },
  ) => ReactNode;
}

/**
 * Wires a react-hook-form Controller to FormItem's label/error/layout.
 * Must be used inside <Form>, whose render params supply `control`. Passing it
 * is what types the field: TFieldValues comes from the control and the value
 * type from `name`, so `field.value` is that one field's type rather than a
 * union of every field in the form.
 * Renders any input via `render`, not tied to a specific input component.
 * The rendered input must attach `field.ref` for pressing the label to
 * focus it, via react-hook-form's own setFocus, and wire FormItem's render
 * params (`labelId`, `describedBy`, `invalid`, `required`) to its ARIA state.
 */
export function FormField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  control,
  name,
  label,
  required,
  validate,
  renderError,
  render,
}: FormFieldProps<TFieldValues, TName>): ReactNode {
  const { setFocus } = useFormContext<TFieldValues>();

  return (
    <Controller
      control={control}
      name={name}
      rules={{ required: Boolean(required), validate }}
      render={({ field, fieldState }) => {
        const requiredError =
          fieldState.error?.type === "required" && required !== true
            ? required
            : undefined;
        return (
          <FormItem
            label={label}
            required={Boolean(required)}
            // A rule without a message (`required` true, a validator returning
            // false) reports an empty one: the field is still in error.
            invalid={fieldState.error !== undefined}
            isRequiredError={fieldState.error?.type === "required"}
            error={
              renderError
                ? renderError(fieldState.error)
                : (requiredError ?? fieldState.error?.message)
            }
            render={(params) => render({ field, ...params })}
            onLabelPress={() => {
              setFocus(name);
            }}
          />
        );
      }}
    />
  );
}
