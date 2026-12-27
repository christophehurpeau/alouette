import { fileURLToPath } from "node:url";
import { withCustomConfig } from "react-docgen-typescript";
import type { Plugin } from "vite";

const prefix = "virtual:alouette-props/";
const alouetteSrc = fileURLToPath(
  new URL("../../alouette/src/", import.meta.url),
);

/**
 * `import props from "virtual:alouette-props/ui/actions/Button"` is the props
 * of that source file, read from its TypeScript types and JSDoc at build time.
 */
export function alouetteProps(): Plugin {
  const parser = withCustomConfig(
    fileURLToPath(new URL("../../alouette/tsconfig.json", import.meta.url)),
    {
      shouldExtractLiteralValuesFromEnum: true,
      shouldRemoveUndefinedFromOptional: true,
      // Declared by alouette: a component extending a react-native one lists
      // hundreds of props otherwise.
      propFilter: (prop) =>
        prop.declarations?.some(
          ({ fileName }) => !fileName.includes("node_modules"),
        ) ?? false,
    },
  );

  return {
    name: "alouette-props",
    resolveId(id) {
      return id.startsWith(prefix) ? `\0${id}` : undefined;
    },
    load(id) {
      if (!id.startsWith(`\0${prefix}`)) return undefined;
      const file = `${alouetteSrc}${id.slice(prefix.length + 1)}.tsx`;
      this.addWatchFile(file);
      const components = parser.parse(file).map((component) => ({
        name: component.displayName,
        description: component.description,
        props: Object.values(component.props).map((prop) => ({
          name: prop.name,
          type: prop.type.raw ?? prop.type.name,
          required: prop.required,
          description: prop.description,
        })),
      }));
      return `export default ${JSON.stringify(components)};`;
    },
  };
}
