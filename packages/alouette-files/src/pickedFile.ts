/** A file held by a `FileInput` or an `ImagePicker`. */
export interface PickedFile {
  /** Unique in its field. A file the app already stores keeps its own id. */
  id: string;
  name: string;
  /** In bytes. */
  size?: number;
  mimeType?: string;
  /**
   * Where the file is read from: a local file on native, or the URL of one the
   * app already stores. Unset for a file just picked on web, which is `file`.
   */
  uri?: string;
  /** Web only: the browser's own file, to upload. */
  file?: File;
}

/** What a picker or a drop hands over, before the field's rules are applied. */
export interface FileCandidate extends Omit<PickedFile, "id"> {
  /**
   * `undefined` when the system did not tell it, having filtered the files
   * itself; `""` when the browser knows no type for the file, which it may
   * have been handed by a drop, unfiltered.
   */
  mimeType?: string;
  isFolder?: boolean;
}
