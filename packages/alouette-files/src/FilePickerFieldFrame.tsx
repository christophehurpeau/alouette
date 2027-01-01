import {
  ErrorMessage,
  PresenceList,
  type SVGIconElement,
  StableAccentScope,
  View,
  animationDurationsMs,
  twMerge,
} from "alouette";
import { type ReactNode, type Ref, useImperativeHandle } from "react";
import { Dropzone } from "./Dropzone";
import { defaultFilePickerLabels } from "./defaultFilePickerLabels";
import { describeRefusals } from "./describeRefusals";
import type { FilePicker } from "./filePicker.shared";
import type {
  FilePickerFieldProps,
  FilePickerLabels,
} from "./filePickerField.shared";
import type { PressableElement } from "./moveFocusTo";
import type { PickedFile } from "./pickedFile";
import { useFileDrop } from "./useFileDrop";
import type { FilePickerFieldState } from "./useFilePickerField";

export interface RemoveButtonProps {
  ref: Ref<PressableElement>;
  "aria-label": string;
  disabled: boolean;
  onPress: () => void;
}

export interface FileRenderParams {
  file: PickedFile;
  /** Just added: it enters. */
  entering: boolean;
  labels: FilePickerLabels;
  removeButtonProps: RemoveButtonProps;
}

interface FilePickerFieldFrameProps extends Pick<
  FilePickerFieldProps,
  | "accent"
  | "aria-describedby"
  | "aria-label"
  | "aria-labelledby"
  | "className"
  | "disabled"
  | "invalid"
  | "labels"
  | "locale"
  | "ref"
  | "testID"
> {
  field: FilePickerFieldState;
  picker: FilePicker;
  /** What the default labels name. */
  kind: "file" | "image";
  icon: SVGIconElement;
  activeIcon: SVGIconElement;
  listClassName?: string;
  /** Of the frame around each file. */
  itemClassName?: string;
  exitClassName: string;
  exitDurationMs: number;
  renderFile: (params: FileRenderParams) => ReactNode;
}

function chooseLabel(
  { files, full, rules }: FilePickerFieldState,
  labels: FilePickerLabels,
): string {
  if (full) return labels.full;
  return rules.maxFiles === 1 && files.length > 0
    ? labels.replace
    : labels.choose;
}

/**
 * The drop zone, what it refused, and the files. Each part brings its own gap,
 * inside the frame it folds with, so the page below moves by nothing but the
 * fold.
 */
export function FilePickerFieldFrame({
  field,
  picker,
  kind,
  icon,
  activeIcon,
  listClassName,
  itemClassName,
  exitClassName,
  exitDurationMs,
  renderFile,
  disabled = false,
  invalid,
  accent,
  labels: customLabels,
  locale,
  ref,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  "aria-describedby": ariaDescribedby,
  testID,
}: FilePickerFieldFrameProps): ReactNode {
  const { files, full, refusals, rules, dropzoneRef, pickerParams } = field;
  const labels = {
    ...defaultFilePickerLabels(kind, rules.maxFiles, locale),
    ...customLabels,
  };
  const pending = full || picker.busy;
  const { supported: canDrop, dragging } = useFileDrop({
    targetRef: dropzoneRef,
    enabled: !disabled && !pending,
    onDrop: (candidates) => {
      pickerParams.onPick(candidates);
      pickerParams.onClose();
    },
  });
  useImperativeHandle(ref, () => ({
    focus: () => {
      dropzoneRef.current?.focus();
    },
  }));

  // Untyped by react-native, which ignores it.
  const ariaInvalidProps = { "aria-invalid": invalid === true };

  // Stable: `invalid` toggles while the form is edited, and a plain AccentScope
  // would remount the field (and drop its focus) with it. The files keep the
  // accent of the field: it is the field that is in error, not each of them.
  return (
    <StableAccentScope accent={accent}>
      <View
        role="group"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        {...ariaInvalidProps}
        className={twMerge("self-stretch", className)}
        testID={testID}
      >
        {picker.element}
        <StableAccentScope accent={invalid ? "danger" : undefined}>
          <Dropzone
            ref={dropzoneRef}
            icon={icon}
            activeIcon={activeIcon}
            label={chooseLabel(field, labels)}
            dropLabel={canDrop && !full ? labels.drop : undefined}
            dragging={dragging}
            disabled={disabled}
            pending={pending}
            busy={picker.busy}
            aria-describedby={ariaDescribedby}
            onPress={picker.open}
          />
        </StableAccentScope>
        {/* A live region announces what is added once it exists. */}
        <View role="alert">
          <PresenceList
            exitDurationMs={animationDurationsMs.disclose}
            enterClassName="animate-disclose-in"
            exitClassName="animate-disclose-out"
            className="overflow-hidden"
          >
            {refusals.length === 0 ? null : (
              <View key="refusals" className="pt-xs">
                <ErrorMessage
                  size="sm"
                  variant="flat"
                  dismissIconAriaLabel={labels.dismiss}
                  onDismiss={field.dismissRefusals}
                >
                  {describeRefusals(refusals, labels, rules)}
                </ErrorMessage>
              </View>
            )}
          </PresenceList>
        </View>
        <View role="list" aria-live="polite" className={listClassName}>
          <PresenceList
            exitDurationMs={exitDurationMs}
            exitClassName={exitClassName}
            className={itemClassName}
          >
            {files.map((file) => (
              <View key={file.id} role="listitem" aria-label={file.name}>
                {renderFile({
                  file,
                  entering: !field.isInitial(file),
                  labels,
                  removeButtonProps: {
                    ref: (element) => field.registerRemoveButton(file, element),
                    "aria-label": labels.remove(file.name),
                    disabled,
                    onPress: () => {
                      field.removeFile(file);
                    },
                  },
                })}
              </View>
            ))}
          </PresenceList>
        </View>
      </View>
    </StableAccentScope>
  );
}
