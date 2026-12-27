import type { FileDrop, UseFileDropParams } from "./useFileDrop.shared";

/** Web only: a native app is not dropped files. */
export function useFileDrop(_params: UseFileDropParams): FileDrop {
  return { supported: false, dragging: false };
}
