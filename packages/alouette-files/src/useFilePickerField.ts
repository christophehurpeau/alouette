import { type RefObject, useRef, useState } from "react";
import {
  type FileRules,
  type Refusal,
  admitFiles,
  remainingCapacity,
} from "./admitFiles";
import type { FilePickerParams } from "./filePicker.shared";
import type { FilePickerFieldProps } from "./filePickerField.shared";
import { type PressableElement, moveFocusTo } from "./moveFocusTo";
import type { PickedFile } from "./pickedFile";

const noFiles: readonly PickedFile[] = [];

export interface FilePickerFieldState {
  files: readonly PickedFile[];
  rules: FileRules;
  /** The file was there from the mount: it does not enter. */
  isInitial: (file: PickedFile) => boolean;
  refusals: readonly Refusal[];
  dismissRefusals: () => void;
  /** No more file can be picked. */
  full: boolean;
  pickerParams: FilePickerParams;
  removeFile: (file: PickedFile) => void;
  dropzoneRef: RefObject<PressableElement | null>;
  registerRemoveButton: (
    file: PickedFile,
    element: PressableElement | null,
  ) => (() => void) | undefined;
}

/** The files of the field, and what is done to them. */
export function useFilePickerField({
  value,
  defaultValue = noFiles,
  onValueChange,
  accept,
  maxFiles,
  maxSizeBytes,
  onBlur,
  onPickError,
}: FilePickerFieldProps): FilePickerFieldState {
  const [internalFiles, setInternalFiles] = useState(defaultValue);
  const files = value ?? internalFiles;
  const initialFilesRef = useRef(files);
  const [refusals, setRefusals] = useState<readonly Refusal[]>([]);
  const rules: FileRules = { accept, maxFiles, maxSizeBytes };

  // A picker answers long after the render that opened it.
  const latestRef = useRef({ files, onValueChange });
  latestRef.current = { files, onValueChange };

  const setFiles = (next: readonly PickedFile[]): void => {
    if (value === undefined) setInternalFiles(next);
    latestRef.current.onValueChange?.([...next]);
  };

  const dropzoneRef = useRef<PressableElement>(null);
  const removeButtonsRef = useRef(new Map<string, PressableElement>());

  return {
    files,
    rules,
    isInitial: ({ id }) =>
      initialFilesRef.current.some((file) => file.id === id),
    refusals,
    dismissRefusals: () => {
      setRefusals([]);
      if (dropzoneRef.current) moveFocusTo(dropzoneRef.current);
    },
    full: remainingCapacity(files.length, maxFiles) === 0,
    pickerParams: {
      accept,
      capacity: remainingCapacity(files.length, maxFiles),
      onPick: (candidates) => {
        if (candidates.length === 0) return;
        const current = latestRef.current.files;
        const admission = admitFiles({ ...rules, files: current, candidates });
        setRefusals(admission.refusals);
        if (admission.files !== current) setFiles(admission.files);
      },
      onClose: () => {
        onBlur?.();
      },
      onError: onPickError,
    },
    // The pressed button leaves with its file, which would drop the focus on
    // the page: it goes to the button taking its place, else to the one before
    // it, else to the drop zone.
    removeFile: ({ id }) => {
      const index = files.findIndex((file) => file.id === id);
      // Pressed again while it leaves.
      if (index === -1) return;
      const neighbour = files[index + 1] ?? files[index - 1];
      const focusTarget =
        (neighbour && removeButtonsRef.current.get(neighbour.id)) ??
        dropzoneRef.current;
      setRefusals([]);
      setFiles(files.filter((file) => file.id !== id));
      if (focusTarget) moveFocusTo(focusTarget);
    },
    dropzoneRef,
    registerRemoveButton: ({ id }, element) => {
      if (element === null) return undefined;
      removeButtonsRef.current.set(id, element);
      return () => {
        removeButtonsRef.current.delete(id);
      };
    },
  };
}
