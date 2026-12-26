// Writes src/editor-colors.css from editorColors.ts.

/* oxlint-disable import/extensions */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { format } from "oxfmt";
import { editorColorsCss } from "./editorColors.ts";

const file = join(import.meta.dirname, "../src/editor-colors.css");
const { code, errors } = await format(file, editorColorsCss, {
  printWidth: 80,
});
if (errors.length > 0) {
  throw new Error(`Failed to format ${file}: ${JSON.stringify(errors)}`);
}
writeFileSync(file, code);
console.log(`Wrote ${file}`);
