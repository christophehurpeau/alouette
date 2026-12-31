import path from "node:path";
import { type ComponentDoc, withCustomConfig } from "react-docgen-typescript";

// Astro runs from the package root.
const alouette = path.resolve(process.cwd(), "../alouette");

const parser = withCustomConfig(path.join(alouette, "tsconfig.json"), {
  shouldExtractLiteralValuesFromEnum: true,
  shouldRemoveUndefinedFromOptional: true,
  // Declared by alouette: a component extending a react-native one lists
  // hundreds of props otherwise.
  propFilter: (prop) =>
    prop.declarations?.some(
      ({ fileName }) => !fileName.includes("node_modules"),
    ) ?? false,
});

const parsed = new Map<string, ComponentDoc[]>();

/** A component's props, read from its TypeScript types and JSDoc. */
export function componentDoc(file: string, name: string): ComponentDoc {
  const components =
    parsed.get(file) ?? parser.parse(path.join(alouette, "src", file));
  parsed.set(file, components);

  const component = components.find(
    (candidate) => candidate.displayName === name,
  );
  if (!component) throw new Error(`No component named "${name}" in ${file}`);
  return component;
}
