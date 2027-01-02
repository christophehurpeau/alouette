import type { ReactNode } from "react";
import type { FieldValues } from "react-hook-form";
import {
  EditableSection,
  type EditableSectionProps,
} from "../containers/EditableSection";
import { type FormEditorProps, useFormEditorModal } from "./useFormEditorModal";

export interface FormEditableSectionProps<TFieldValues extends FieldValues>
  extends
    Pick<
      EditableSectionProps,
      | "accent"
      | "children"
      | "className"
      | "details"
      | "disabled"
      | "editAriaLabel"
      | "editIcon"
      | "editIconVariant"
      | "title"
      | "titleBadge"
      | "titleLevel"
    >,
    Omit<FormEditorProps<TFieldValues>, "size" | "title"> {
  /** Size of the editor modal. */
  modalSize?: FormEditorProps<TFieldValues>["size"];
  /** Heading of the editor modal. Defaults to `title`. */
  modalTitle?: string;
}

/**
 * An EditableSection whose editor is a modal owning its own Form. The Form
 * mounts at each opening, on `defaultValues`, so an abandoned edit leaves
 * nothing behind. The body stays `children`, so the read-only content is
 * written as plain JSX.
 */
export function FormEditableSection<TFieldValues extends FieldValues>({
  title,
  titleBadge,
  titleLevel,
  details,
  editAriaLabel,
  editIcon,
  editIconVariant,
  accent,
  className,
  disabled,
  modalSize,
  modalTitle,
  children,
  ...editorProps
}: FormEditableSectionProps<TFieldValues>): ReactNode {
  const { open, editor } = useFormEditorModal<TFieldValues>({
    ...editorProps,
    title: modalTitle ?? title,
    size: modalSize,
    accent,
  });

  return (
    <EditableSection
      title={title}
      titleBadge={titleBadge}
      titleLevel={titleLevel}
      details={details}
      editAriaLabel={editAriaLabel}
      editIcon={editIcon}
      editIconVariant={editIconVariant}
      accent={accent}
      className={className}
      disabled={disabled}
      onEdit={open}
    >
      {children}
      {editor}
    </EditableSection>
  );
}
