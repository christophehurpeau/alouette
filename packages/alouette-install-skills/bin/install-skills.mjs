#!/usr/bin/env node
// Holds the npm name `alouette-install-skills`, so that `npx
// alouette-install-skills` run where alouette's own bin is not linked can never
// download someone else's package of that name. It installs nothing itself: it
// runs the command of the alouette installed in the current project, whose
// skills match that version, and refuses when there is none.

import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const projectRequire = createRequire(join(process.cwd(), "package.json"));

let alouettePackageJsonPath;
try {
  alouettePackageJsonPath = projectRequire.resolve("alouette/package.json");
} catch {
  console.error(
    "alouette is not installed in this project. Install it, then run this command from the project root.",
  );
  process.exit(1);
}

await import(
  pathToFileURL(
    join(dirname(alouettePackageJsonPath), "bin", "install-skills.mjs"),
  ).href
);
