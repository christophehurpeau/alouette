import type { AccentOrNeutral } from "alouette";
import type { Ref } from "react";
import type { FileRules } from "./admitFiles";
import type { PickedFile } from "./pickedFile";

export interface FilePickerLabels {
  /** The press that opens the picker. */
  choose: string;
  /** Follows `choose` where files can be dropped. */
  drop: string;
  /** In place of both, in a field of one file that holds it. */
  replace: string;
  /** In place of all, once `maxFiles` is reached. */
  full: string;
  remove: (name: string) => string;
  /** Names the press that closes the message about the refused files. */
  dismiss: string;
  /** Why files were refused; their names follow. */
  refusedType: string;
  refusedFolder: string;
  refusedSize: (maxSize: string) => string;
  refusedCount: (maxFiles: number) => string;
  /** The size of a file, and the maximum one. */
  fileSize: (bytes: number) => string;
}

export interface FilePickerFieldProps extends FileRules {
  /** Controlled files: those picked, and those the app already stores. */
  value?: readonly PickedFile[];
  /** Initial files for uncontrolled usage. */
  defaultValue?: readonly PickedFile[];
  /**
   * Called with all the files the field holds, after files were added or one
   * removed.
   */
  onValueChange?: (files: PickedFile[]) => void;
  /**
   * MIME types, wildcards (`image/*`) or extensions (`.md`). A file of another
   * type is refused, and the field says so.
   */
  accept?: readonly string[];
  /** Unlimited by default. With 1, the next file replaces the one held. */
  maxFiles?: number;
  /**
   * The heaviest file accepted. One whose size the system does not tell goes
   * through: the server has the last word.
   */
  maxSizeBytes?: number;
  disabled?: boolean;
  /**
   * The field is in error, as on `InputText`. From `FormItem`'s render params,
   * next to `describedBy`. There is no `aria-required`: ARIA allows it neither
   * on a group nor on a button, FormItem's marker carries it.
   */
  invalid?: boolean;
  /**
   * Accent of the field. Defaults to the inherited one; `invalid` takes danger
   * over it.
   */
  accent?: AccentOrNeutral;
  /**
   * BCP 47 tag whose decimal separator the file sizes are written with
   * (`fr-FR` shows `1,5 MB`), the app's own. Defaults to a point. The units are
   * translated by `labels.fileSize`, which takes its place.
   */
  locale?: string;
  /** Translates the field. Defaults to English. */
  labels?: Partial<FilePickerLabels>;
  /** The user is done with the field: its picker closed, or files were dropped. */
  onBlur?: () => void;
  /**
   * The system's picker failed to open, or to copy the files. Unset, the error
   * is left unhandled. Native only.
   */
  onPickError?: (error: unknown) => void;
  ref?: Ref<{ focus: () => void }>;
  className?: string;
  /** Accessible name, for a field no visible label names. */
  "aria-label"?: string;
  /** Id of the visible label naming the field, `FormItem`'s `labelId`. */
  "aria-labelledby"?: string;
  /**
   * Ids of the texts describing the field, `FormItem`'s `describedBy`. Web only
   * in effect.
   */
  "aria-describedby"?: string;
  testID?: string;
}
