import pobTypescriptReactConfig from "@pob/eslint-config-typescript-react";

const { configs: pobTypescriptReactConfigs } = pobTypescriptReactConfig;

export default [
  {
    ignores: [
      "**/.tamagui/**",
      "**/.storybook/**",
      "**/storybook-static/**",
      "**/.rnstorybook/**",
      "**/alouette-icons/lib/**",
      "**/.design-sync/**",
      "**/.ds-sync/**",
      "**/ds-bundle/**",
      "**/generated-docs/**",
    ],
  },
  ...pobTypescriptReactConfigs.node,
  ...pobTypescriptReactConfigs.monorepo,
  {
    files: ["**/*.stories.{ts,tsx}"],
    settings: {
      "import-x/core-modules": ["storybook", "storybook/test"],
    },
  },
  {
    files: ["**/*.test.{ts,tsx}"],
    rules: {
      // Test tooling (vitest, @testing-library) lives in the root devDependencies
      // and is run from the workspace root, so check the root package.json too.
      "import-x/no-extraneous-dependencies": [
        "error",
        {
          devDependencies: true,
          packageDir: [
            import.meta.dirname,
            `${import.meta.dirname}/packages/alouette`,
            `${import.meta.dirname}/packages/alouette-dnd`,
            `${import.meta.dirname}/packages/alouette-editor`,
            `${import.meta.dirname}/packages/alouette-file-tree`,
            `${import.meta.dirname}/packages/alouette-files`,
            `${import.meta.dirname}/packages/alouette-markdown`,
          ],
        },
      ],
    },
  },
  // tailwind-variants' own `tv`, `cn` and `twMerge` merge with its built-in
  // tables, which know neither alouette's named scale nor its utilities.
  {
    files: [
      "packages/{alouette,alouette-dnd,alouette-editor,alouette-file-tree,alouette-files,alouette-markdown}/src/**/*.{ts,tsx}",
    ],
    ignores: [
      "packages/alouette/src/core/tv.ts",
      "packages/alouette/src/core/tv.test.ts",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            ...["tailwind-variants", "tailwind-variants/config"].map(
              (name) => ({
                name,
                importNames: ["tv", "createTV", "cn", "cnMerge", "twMerge"],
                message:
                  "Import `tv` from `src/core/tv` and `twMerge` from `src/core/twMerge` (from `alouette` in another package) instead.",
              }),
            ),
            {
              name: "tailwind-variants/lite",
              importNames: ["tv", "createTV"],
              message:
                "Import `tv` from `src/core/tv` (from `alouette` in another package) instead.",
            },
            {
              name: "tailwind-variants/merge",
              importNames: ["cn", "twMerge"],
              message:
                "Import `twMerge` from `src/core/twMerge` (from `alouette` in another package) instead.",
            },
          ],
        },
      ],
    },
  },
  // alouette's package exports declare only the node / react-native / browser
  // conditions (no "default"), which metro and the bundlers resolve but the
  // eslint node resolver cannot follow from a consumer package.
  {
    files: [
      "packages/{alouette-dnd,alouette-editor,alouette-file-tree,alouette-files,alouette-markdown,expo-demo-app}/**/*.{ts,tsx}",
    ],
    rules: {
      "import-x/no-unresolved": ["error", { ignore: ["^alouette(/|$)"] }],
    },
  },
  // docs-site resolves alouette to its sources (rspress.config.ts).
  {
    files: ["packages/docs-site/**/*.{ts,tsx}"],
    rules: {
      "import-x/no-unresolved": ["error", { ignore: ["^alouette(/|$)"] }],
    },
  },
  // Rspress asks for a later patch of React than the one React Native pins:
  // pnpm-workspace.yaml overrides it.
  {
    files: ["packages/docs-site/package.json"],
    rules: {
      "check-package-dependencies/no-direct-duplicate-dependencies": [
        "error",
        {
          onlyWarnsFor: {
            "@rspress/core": ["react", "react-dom", "@types/react"],
          },
        },
      ],
    },
  },
  // react-native-css (NativeWind v5's native engine) breaks at runtime with
  // lightningcss >=1.31 ("failed to deserialize Specifier"), so the app pins
  // lightningcss to 1.30.x. Vite wants ^1.32.0 and nests its own copy. This
  // intentional split would otherwise be a hard duplicate-dependency error.
  {
    files: ["**/storybook-native-app/package.json"],
    rules: {
      "check-package-dependencies/no-direct-duplicate-dependencies": [
        "error",
        {
          onlyWarnsFor: {
            vite: ["lightningcss"],
            "vite-plugin-rnw": ["@vitejs/plugin-react"],
          },
        },
      ],
    },
  },
];
