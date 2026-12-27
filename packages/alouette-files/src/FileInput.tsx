import {
  Box,
  Icon,
  IconButton,
  Text,
  View,
  animationDurationsMs,
  tv,
} from "alouette";
import { FileRegularIcon } from "alouette-icons/phosphor-icons/File";
import { TrashRegularIcon } from "alouette-icons/phosphor-icons/Trash";
import {
  UploadSimpleDuotoneIcon,
  UploadSimpleRegularIcon,
} from "alouette-icons/phosphor-icons/UploadSimple";
import type { ReactNode } from "react";
import {
  FilePickerFieldFrame,
  type FileRenderParams,
} from "./FilePickerFieldFrame";
import type { FilePickerFieldProps } from "./filePickerField.shared";
import { useDocumentPicker } from "./useDocumentPicker";
import { useFilePickerField } from "./useFilePickerField";

export type FileInputProps = FilePickerFieldProps;

// The row brings its gap with it, inside the frame that folds.
const fileRowVariants = tv({
  base: "overflow-hidden pt-xs",
  variants: { entering: { true: "animate-disclose-in", false: "" } },
});

function FileRow({
  file: { name, size },
  entering,
  labels,
  removeButtonProps,
}: FileRenderParams): ReactNode {
  return (
    <View className={fileRowVariants({ entering })}>
      <Box className="surface-flat surface-xxs flex-row items-center gap-xs py-xxs pl-sm pr-xxs">
        <Icon icon={<FileRegularIcon />} size={20} className="text-muted" />
        <Text numberOfLines={1} className="shrink grow text-sm">
          {name}
        </Text>
        {size === undefined ? null : (
          <Text className="shrink-0 text-xs text-muted">
            {labels.fileSize(size)}
          </Text>
        )}
        <IconButton
          {...removeButtonProps}
          variant="soft"
          size="sm"
          icon={<TrashRegularIcon />}
        />
      </Box>
    </View>
  );
}

/**
 * Files of any type, picked in the system's own picker or dropped on the field
 * on web. It holds the files and uploads nothing: sending them is the app's.
 */
export function FileInput(props: FileInputProps): ReactNode {
  const field = useFilePickerField(props);
  const picker = useDocumentPicker(field.pickerParams);
  return (
    <FilePickerFieldFrame
      {...props}
      field={field}
      picker={picker}
      kind="file"
      icon={<UploadSimpleRegularIcon />}
      activeIcon={<UploadSimpleDuotoneIcon />}
      itemClassName="overflow-hidden"
      exitClassName="animate-disclose-out"
      exitDurationMs={animationDurationsMs.disclose}
      renderFile={(params) => <FileRow {...params} />}
    />
  );
}
