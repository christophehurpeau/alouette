import type { FileCandidate } from "./pickedFile";

export function candidateOfFile(file: File): FileCandidate {
  return { name: file.name, size: file.size, mimeType: file.type, file };
}
