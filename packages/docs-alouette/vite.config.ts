import { createRequire } from "node:module";
import { URL, fileURLToPath } from "node:url";
import mdx from "@mdx-js/rollup";
import tailwindcss from "@tailwindcss/vite";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import { defineConfig } from "vite";
import { rnw } from "vite-plugin-rnw";
import { alouetteProps } from "./vite/propsPlugin.ts";

// The react-native-web + NativeWind v5 setup is the one of
// storybook-native-app/vite.config.ts, where each line is explained: a kept
// site would share it from one module.
const requireCommonjs = createRequire(import.meta.url);
const nativewindBabelPreset = requireCommonjs("nativewind/babel").default;

const extensions = [
  ".mjs",
  ".js",
  ".mts",
  ".ts",
  ".jsx",
  ".tsx",
  ".json",
].flatMap((extension) => [`.web${extension}`, extension]);

function sourceOf(packageName: string): string {
  return fileURLToPath(new URL(`../${packageName}/src`, import.meta.url));
}

export default defineConfig({
  // Relative, so the build is served from any path (GitHub Pages included).
  base: "./",
  define: {
    // The stories shown as examples force a state (`forceStyle="hover"`),
    // which the components compile in for Storybook only.
    "process.env.EXPO_PUBLIC_STORYBOOK_ENABLED": "true",
    "process.env.EXPO_OS": JSON.stringify("web"),
  },
  css: {
    postcss: {},
  },
  optimizeDeps: {
    rolldownOptions: {
      moduleTypes: {
        ".web.js": "jsx",
        ".js": "jsx",
        ".web.ts": "ts",
        ".web.mjs": "js",
        ".web.mts": "ts",
      },
    },
    holdUntilCrawlEnd: true,
    include: [
      "react-native-css/components/FlatList",
      "react-native-css/components/Image",
      "react-native-css/components/KeyboardAvoidingView",
      "react-native-css/components/Pressable",
      "react-native-css/components/ScrollView",
      "react-native-css/components/Text",
      "react-native-css/components/TextInput",
      "react-native-css/components/View",
    ],
    exclude: ["alouette-icons"],
  },
  resolve: {
    extensions,
    alias: {
      // The stories shown as examples import their test helpers from here:
      // the site never runs a `play`, so it does not ship them.
      "storybook/test": fileURLToPath(
        new URL("./src/storybookTestStub.ts", import.meta.url),
      ),
      alouette: sourceOf("alouette"),
      "alouette-editor": sourceOf("alouette-editor"),
    },
  },
  plugins: [
    alouetteProps(),
    // `.mdx` pages, and the `.md` skills shipped to AI agents, become React
    // components; their YAML frontmatter is dropped.
    {
      enforce: "pre",
      ...mdx({ remarkPlugins: [remarkFrontmatter, remarkGfm] }),
    },
    rnw({
      babel: {
        babelrc: false,
        configFile: false,
        overrides: [
          {
            exclude: /node_modules/,
            presets: [nativewindBabelPreset],
          },
        ],
      },
    }),
    tailwindcss(),
  ],
});
