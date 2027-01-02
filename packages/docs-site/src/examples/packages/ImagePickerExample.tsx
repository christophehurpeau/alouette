import { ImagePicker, type PickedFile } from "alouette-files/image-picker";
import { type ReactNode, useState } from "react";

export function ImagePickerExample(): ReactNode {
  const [photos, setPhotos] = useState<readonly PickedFile[]>([]);

  return (
    <ImagePicker aria-label="Photos" value={photos} onValueChange={setPhotos} />
  );
}
