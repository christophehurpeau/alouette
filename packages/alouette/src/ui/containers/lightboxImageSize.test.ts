import { describe, expect, it } from "vitest";
import { fitImage } from "./lightboxImageSize.ts";

const frame = { width: 400, height: 300 };

describe("fitImage", () => {
  it.each([
    ["wider than the frame", { width: 1600, height: 800 }, [400, 200]],
    ["taller than the frame", { width: 600, height: 1200 }, [150, 300]],
    ["of the frame's proportions", { width: 800, height: 600 }, [400, 300]],
    ["smaller than the frame", { width: 48, height: 32 }, [48, 32]],
  ])("shows an image %s whole", (_, naturalSize, [width, height]) => {
    expect(fitImage({ frame, naturalSize })).toEqual({ width, height });
  });

  it("fills the frame when the natural size is unknown", () => {
    expect(fitImage({ frame, naturalSize: undefined })).toEqual(frame);
  });
});
