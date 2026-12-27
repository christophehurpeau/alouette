import type { ReactNode } from "react";
import { tv } from "../../core/tv";
import { View } from "../primitives/View";
import {
  LightboxPage,
  type LightboxStageProps,
  isMounted,
} from "./LightboxStage.shared";

const pageVariants = tv({
  base: "absolute inset-0 transition-opacity duration-fade ease-standard",
  variants: {
    current: { true: "opacity-100", false: "opacity-0" },
  },
});

/** The images stacked, cross-fading from one to the next. */
export function LightboxStage({
  images,
  index,
  onClose,
}: LightboxStageProps): ReactNode {
  return (
    <View aria-live="polite" className="flex-1">
      {images.map((image, imageIndex) =>
        isMounted(imageIndex, index) ? (
          <View
            key={image.key}
            aria-hidden={imageIndex !== index}
            pointerEvents={imageIndex === index ? "auto" : "none"}
            className={pageVariants({ current: imageIndex === index })}
          >
            <LightboxPage onClose={onClose}>{image}</LightboxPage>
          </View>
        ) : null,
      )}
    </View>
  );
}
