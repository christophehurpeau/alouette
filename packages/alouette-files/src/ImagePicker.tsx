import {
  AvatarImage,
  IconButton,
  View,
  animationDurationsMs,
  tv,
} from "alouette";
import {
  ImagesDuotoneIcon,
  ImagesRegularIcon,
} from "alouette-icons/phosphor-icons/Images";
import { TrashRegularIcon } from "alouette-icons/phosphor-icons/Trash";
import type { ReactNode } from "react";
import {
  FilePickerFieldFrame,
  type FileRenderParams,
} from "./FilePickerFieldFrame";
import type { FilePickerFieldProps } from "./filePickerField.shared";
import { useFilePickerField } from "./useFilePickerField";
import { useImageLibrary } from "./useImageLibrary";
import { useImageUri } from "./useImageUri";

export type ImagePickerProps = FilePickerFieldProps;

const anyImage = ["image/*"];

const imageTileVariants = tv({
  base: "size-[100px] overflow-hidden rounded-sm bg-lowered",
  variants: { entering: { true: "animate-zoom-in", false: "" } },
});

function ImageTile({
  file,
  entering,
  removeButtonProps,
}: FileRenderParams): ReactNode {
  const uri = useImageUri(file);
  return (
    <View className={imageTileVariants({ entering })}>
      {uri === undefined ? (
        <View className="skeleton size-full rounded-none" />
      ) : (
        <AvatarImage src={uri} />
      )}
      <IconButton
        {...removeButtonProps}
        // Raised and neutral: its ground is opaque, so it reads on any picture.
        accent="neutral"
        size="sm"
        icon={<TrashRegularIcon />}
        className="absolute right-xxs top-xxs"
      />
    </View>
  );
}

/**
 * Images, picked in the photo library on native and in the file dialog on web,
 * or dropped on the field, and shown as thumbnails.
 */
export function ImagePicker({
  accept = anyImage,
  ...props
}: ImagePickerProps): ReactNode {
  const field = useFilePickerField({ ...props, accept });
  const picker = useImageLibrary(field.pickerParams);
  return (
    <FilePickerFieldFrame
      {...props}
      field={field}
      picker={picker}
      kind="image"
      icon={<ImagesRegularIcon />}
      activeIcon={<ImagesDuotoneIcon />}
      listClassName="-mr-xs flex-row flex-wrap"
      itemClassName="pr-xs pt-xs"
      exitClassName="animate-zoom-out"
      exitDurationMs={animationDurationsMs.dismiss}
      renderFile={(params) => <ImageTile {...params} />}
    />
  );
}
