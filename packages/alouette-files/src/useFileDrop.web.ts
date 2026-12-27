import { useLayoutEffect, useRef, useState } from "react";
import { candidateOfFile } from "./candidateOfFile";
import type { FileCandidate } from "./pickedFile";
import type { FileDrop, UseFileDropParams } from "./useFileDrop.shared";

function readDroppedFiles(dataTransfer: DataTransfer): FileCandidate[] {
  return [...dataTransfer.items].flatMap((item) => {
    const file = item.kind === "file" ? item.getAsFile() : null;
    if (file === null) return [];
    return [
      {
        ...candidateOfFile(file),
        // A folder is handed over as a file nothing can read.
        isFolder: item.webkitGetAsEntry()?.isDirectory === true,
      },
    ];
  });
}

export function useFileDrop({
  targetRef,
  enabled,
  onDrop,
}: UseFileDropParams): FileDrop {
  const [dragging, setDragging] = useState(false);
  const latestRef = useRef({ enabled, onDrop });
  latestRef.current = { enabled, onDrop };

  // Listeners rather than props: react-native-web forwards no drag event. In
  // place as soon as the zone is on screen, a layout effect: a drop before them
  // would open the file.
  useLayoutEffect(() => {
    const target = targetRef.current as unknown as HTMLElement | null;
    if (target === null) return undefined;
    const controller = new AbortController();
    const listen = (
      type: "dragenter" | "dragleave" | "dragover" | "drop",
      listener: (event: DragEvent, dataTransfer: DataTransfer) => void,
    ): void => {
      target.addEventListener(
        type,
        (event) => {
          const { dataTransfer } = event;
          // A dragged text or link is none of the field's business.
          if (dataTransfer?.types.includes("Files")) {
            listener(event, dataTransfer);
          }
        },
        { signal: controller.signal },
      );
    };

    // Prevented even while disabled: the browser would otherwise leave the page
    // to open the file.
    const allowDrop = (event: DragEvent, dataTransfer: DataTransfer): void => {
      event.preventDefault();
      dataTransfer.dropEffect = latestRef.current.enabled ? "copy" : "none";
    };
    listen("dragenter", (event, dataTransfer) => {
      allowDrop(event, dataTransfer);
      setDragging(true);
    });
    listen("dragover", allowDrop);
    listen("dragleave", () => {
      setDragging(false);
    });
    listen("drop", (event, dataTransfer) => {
      event.preventDefault();
      setDragging(false);
      if (latestRef.current.enabled) {
        latestRef.current.onDrop(readDroppedFiles(dataTransfer));
      }
    });
    return () => {
      controller.abort();
    };
  }, [targetRef]);

  return { supported: true, dragging: dragging && enabled };
}
