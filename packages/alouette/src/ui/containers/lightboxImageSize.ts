export interface Size {
  width: number;
  height: number;
}

export interface FitImageParams {
  frame: Size;
  /** `undefined` when the platform does not tell it: the frame is then filled. */
  naturalSize: Size | undefined;
}

/** The largest box of the image's proportions in `frame`, never upscaled. */
export function fitImage({ frame, naturalSize }: FitImageParams): Size {
  if (!naturalSize) return frame;
  const scale = Math.min(
    1,
    frame.width / naturalSize.width,
    frame.height / naturalSize.height,
  );
  return {
    width: naturalSize.width * scale,
    height: naturalSize.height * scale,
  };
}
