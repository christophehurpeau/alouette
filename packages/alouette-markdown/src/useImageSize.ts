import { useEffect, useState } from "react";
import { Image } from "react-native";

export interface ImageSize {
  width: number;
  height: number;
}

interface MeasuredImage {
  url: string;
  size: ImageSize | "failed";
}

/**
 * An image's own size, `null` until it is known. react-native-web draws an image
 * without a size at 0x0, and no style can read it from the file.
 */
export const useImageSize = (url: string): ImageSize | "failed" | null => {
  const [measured, setMeasured] = useState<MeasuredImage | null>(null);

  useEffect(() => {
    let isCurrent = true;
    const measure = (size: MeasuredImage["size"]): void => {
      if (isCurrent) setMeasured({ url, size });
    };
    Image.getSize(
      url,
      (width, height) => {
        // a vector image can have none
        measure(width > 0 && height > 0 ? { width, height } : "failed");
      },
      () => {
        measure("failed");
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [url]);

  return measured?.url === url ? measured.size : null;
};
