import pobTypescriptReactConfig from "@pob/eslint-config-typescript-react";

const { configs: pobTypescriptReactConfigs } = pobTypescriptReactConfig;

export default [
  {
    ignores: [
      "**/.tamagui/**",
      "**/.storybook/**",
      "**/storybook-static/**",
      "**/docs-starlight/public/storybook/**",
      "**/.astro/**",
      "**/.rnstorybook/**",
      "**/alouette-icons/lib/**",
      "**/.design-sync/**",
      "**/.ds-sync/**",
      "**/ds-bundle/**",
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
            `${import.meta.dirname}/packages/alouette-files`,
          ],
        },
      ],
    },
  },
  // tailwind-variants' own `tv`, `cn` and `twMerge` merge with its built-in
  // tables, which know neither alouette's named scale nor its utilities.
  {
    files: [
      "packages/{alouette,alouette-dnd,alouette-editor,alouette-files}/src/**/*.{ts,tsx}",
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
      "packages/{alouette-dnd,alouette-editor,alouette-files,expo-demo-app}/**/*.{ts,tsx}",
    ],
    rules: {
      "import-x/no-unresolved": ["error", { ignore: ["^alouette(/|$)"] }],
    },
  },
  // The documentation prototypes: docs-alouette resolves alouette and
  // alouette-editor to their sources (vite.config.ts), docs-starlight imports
  // Astro's virtual modules.
  {
    files: ["packages/docs-alouette/**/*.{ts,tsx}"],
    rules: {
      "import-x/no-unresolved": [
        "error",
        { ignore: ["^alouette(-editor)?(/|$)"] },
      ],
    },
  },
  {
    files: ["packages/docs-starlight/**/*.ts"],
    rules: {
      "import-x/no-unresolved": ["error", { ignore: ["^astro:"] }],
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
