<h1 align="center">
  alouette-files
</h1>

<p align="center">
  File and image pickers for alouette, with a drop zone on web
</p>

<p align="center">
  <a href="https://npmjs.org/package/alouette-files"><img src="https://img.shields.io/npm/v/alouette-files.svg?style=flat-square" alt="npm version"></a>
  <a href="https://npmjs.org/package/alouette-files"><img src="https://img.shields.io/npm/dw/alouette-files.svg?style=flat-square" alt="npm downloads"></a>
  <a href="https://npmjs.org/package/alouette-files"><img src="https://img.shields.io/node/v/alouette-files.svg?style=flat-square" alt="node version"></a>
  <a href="https://npmjs.org/package/alouette-files"><img src="https://img.shields.io/npm/types/alouette-files.svg?style=flat-square" alt="types"></a>
</p>

- `FileInput` takes files of any type and lists them.
- `ImagePicker` takes images from the photo library and shows them as thumbnails.

On web both are a drop zone too. They check the type, the size and the number of
files, and say which ones they refused. They hold the files; the app sends them.

## Setup

The app already runs [alouette](https://npmjs.org/package/alouette).

```bash
npm install alouette-files
```

On iOS and Android, add the native module of the component you use:

```bash
npx expo install expo-document-picker # FileInput
npx expo install expo-image-picker    # ImagePicker
```

In the app's `global.css`, have Tailwind scan the package's source:

```css
@source '../node_modules/alouette-files/src';
```

## Usage

```tsx
import { FileInput } from "alouette-files/file-input";
import { ImagePicker } from "alouette-files/image-picker";

<FileInput
  aria-label="Attachments"
  accept={["application/pdf", ".md"]}
  maxFiles={5}
  maxSizeBytes={10 * 1024 * 1024}
  value={files}
  onValueChange={setFiles}
/>;

<ImagePicker aria-label="Photos" value={photos} onValueChange={setPhotos} />;
```

Both take the props of a field (`invalid`, `disabled`, `aria-labelledby`,
`aria-describedby`, `onBlur`, `ref`), so they render in a `FormField`.

A file just picked is `file`, the browser's `File`, on web, and `uri`, a local
path, on native. A file the app already stores goes in the value with its own
`id` and its URL as `uri`.

`labels` translates the field, in English by default.
