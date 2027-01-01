---
name: alouette-files
description: >
  Take files or images from the user with the separate alouette-files package:
  FileInput (documents, any type) and ImagePicker (the photo library, shown as
  thumbnails), both with a drop zone on web. Load when adding a file upload, an
  attachment field, a drag and drop zone, a photo or avatar picker, or before
  installing expo-document-picker, expo-image-picker or a dropzone library.
  Form binding is alouette-forms.
sources:
  - packages/alouette-files/src/file-input.ts
  - packages/alouette-files/src/image-picker.ts
  - packages/alouette-files/src/FileInput.tsx
  - packages/alouette-files/src/ImagePicker.tsx
  - packages/alouette-files/src/filePickerField.shared.ts
  - packages/alouette-files/src/pickedFile.ts
  - packages/alouette-files/src/admitFiles.ts
  - packages/alouette-files/src/matchesAccept.ts
  - packages/alouette-files/src/useFilePickerField.ts
  - packages/alouette-files/src/useDocumentPicker.ts
  - packages/alouette-files/src/useImageLibrary.ts
---

# alouette — Files and images

## Setup

`alouette-files` is its own package: install it beside `alouette`, and scan its
source in the app's css entry:

```css
@source "../node_modules/alouette-files/src/**/*.{ts,tsx}";
```

Each component has its own entry and, on iOS and Android, its own native module,
installed with `expo install`. A web-only app needs neither.

| The user picks                    | Import                                           | Native module          |
| --------------------------------- | ------------------------------------------------ | ---------------------- |
| documents, or files of any type   | `FileInput` from `alouette-files/file-input`     | `expo-document-picker` |
| images, seen before they are sent | `ImagePicker` from `alouette-files/image-picker` | `expo-image-picker`    |

`ImagePicker` opens the photo library, which asks no permission, and never the
camera. In `app.config`, keep `expo-image-picker`'s plugin from declaring the
ones the app does not use:

```js
plugins: [["expo-image-picker", { cameraPermission: false, microphonePermission: false }]],
```

## The field

```tsx
import { FileInput, type PickedFile } from "alouette-files/file-input";

const [files, setFiles] = useState<readonly PickedFile[]>([]);

<FileInput
  aria-label="Attachments"
  accept={["application/pdf", ".md"]}
  maxFiles={5}
  maxSizeBytes={10 * 1024 * 1024}
  value={files}
  onValueChange={setFiles}
/>;
```

- The value is always an array. `maxFiles={1}` is the field of one file: the next
  one replaces it.
- The field says itself which files it refused, and why. Check the type and the
  size again on the server.
- Pass the app's `locale` for the decimal separator of the sizes (`1,5 MB` with
  `fr-FR`). The units stay in English unless `labels.fileSize` writes them.
- State the constraints in `FormField` or `FormItem` around it, not in `labels`,
  which translates the field.

## In a form

```tsx
<FormField
  control={control}
  name="photos"
  label="Photos"
  required="Add a photo."
  render={({ field, labelId, describedBy, invalid }) => (
    <ImagePicker
      ref={field.ref}
      value={field.value}
      invalid={invalid}
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      onValueChange={field.onChange}
      onBlur={field.onBlur}
    />
  )}
/>
```

The default value is `[]`, which `required` refuses.

## Sending the files

The field holds the files and uploads nothing. A file just picked is `file` (the
browser's `File`) on web and `uri` (a local path) on native, where
`expo-file-system` reads it:

```ts
import { File as LocalFile } from "expo-file-system";

const body = new FormData();
for (const { file, uri } of files) {
  if (file) body.append("files", file);
  else if (uri) body.append("files", new LocalFile(uri));
}
```

React Native's `{ uri, name, type }` part is refused by Expo's `fetch`.

## Files the app already stores

Pass them in the value with their own `id` and the URL as `uri`. On save, a file
whose `id` is known was kept, one that is missing was removed, and any other is
to upload:

```tsx
<ImagePicker
  aria-label="Photos"
  defaultValue={photos.map(({ id, name, url }) => ({ id, name, uri: url }))}
/>
```

## Common mistakes

### HIGH Previewing or uploading from `uri` on web

Wrong:

```tsx
<Image source={{ uri: files[0].uri }} />
```

Correct:

```tsx
<ImagePicker aria-label="Photos" value={files} onValueChange={setFiles} />
```

A file just picked on web has no `uri`. `ImagePicker` shows it, and frees the
object URL it makes.
