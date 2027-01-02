import { fileURLToPath } from "node:url";
import { defineConfig } from "@rspress/core";
import tailwindcss from "@tailwindcss/postcss";
import { renderLlmsTxt } from "./llmsTxt.ts";

function fromHere(path: string): string {
  return fileURLToPath(new URL(path, import.meta.url));
}

function isAlouette(file: string): boolean {
  return /[/\\]packages[/\\]alouette(?:-[a-z-]+)?[/\\]/.test(file);
}

const repositoryUrl = "https://github.com/christophehurpeau/alouette";

export default defineConfig({
  root: "website",
  outDir: "build",
  base: "/alouette/",
  siteOrigin: "https://christophehurpeau.github.io",
  title: "alouette",
  description:
    "A design system for React Native and the web, styled with NativeWind v5 and Tailwind CSS v4.",
  llms: { llmsTxt: renderLlmsTxt },
  themeConfig: {
    socialLinks: [{ icon: "github", mode: "link", content: repositoryUrl }],
  },
  builderConfig: {
    html: {
      // Not in `head`, which the page of a 404 does not get.
      tags: [
        {
          tag: "link",
          attrs: { rel: "preconnect", href: "https://fonts.googleapis.com" },
        },
        {
          tag: "link",
          attrs: {
            rel: "preconnect",
            href: "https://fonts.gstatic.com",
            crossorigin: true,
          },
        },
        {
          tag: "link",
          attrs: {
            rel: "stylesheet",
            href: "https://fonts.googleapis.com/css2?family=Chivo+Mono:wght@100..900&family=Sora:wght@100..800&display=swap",
          },
        },
      ],
    },
    resolve: {
      extensions: [".ts", ".tsx", ".mjs", ".js", ".jsx", ".json"].flatMap(
        (extension) => [`.web${extension}`, extension],
      ),
      // alouette from its sources: no build needed, and the stories shown as
      // examples share the contexts of the theme around them.
      alias: {
        alouette$: fromHere("../alouette/src/index.ts"),
        "alouette/defaultThemeVariables": fromHere(
          "../alouette/src/defaultThemeVariables.ts",
        ),
        "alouette-dnd/reorderable-list": fromHere(
          "../alouette-dnd/src/reorderable-list.ts",
        ),
        "alouette-editor$": fromHere("../alouette-editor/src/index.ts"),
        "alouette-file-tree$": fromHere("../alouette-file-tree/src/index.ts"),
        "alouette-files/file-input": fromHere(
          "../alouette-files/src/file-input.ts",
        ),
        "alouette-files/image-picker": fromHere(
          "../alouette-files/src/image-picker.ts",
        ),
        "alouette-markdown$": fromHere("../alouette-markdown/src/index.ts"),
        "react-native$": "react-native-web",
        // The stories import it for their `play`, which the site never runs.
        "storybook/test": fromHere("./src/storybookTestStub.ts"),
      },
    },
    source: {
      define: {
        __DEV__: "process.env.NODE_ENV !== 'production'",
        "process.env.EXPO_OS": JSON.stringify("web"),
        // The stories force a state (`forceStyle="hover"`), which the
        // components compile in for Storybook only.
        "process.env.EXPO_PUBLIC_STORYBOOK_ENABLED": JSON.stringify("true"),
      },
    },
    tools: {
      postcss: (_config, { addPlugins }) => {
        addPlugins(tailwindcss());
      },
      rspack: (_config, { appendPlugins, rspack }) => {
        // What NativeWind's Metro resolver does: alouette's react-native
        // components take their `className` through react-native-css.
        appendPlugins([
          new rspack.NormalModuleReplacementPlugin(
            /^react-native$/,
            (resolveData) => {
              if (isAlouette(resolveData.contextInfo.issuer)) {
                resolveData.request = "react-native-css/components";
              }
            },
          ),
          // The stories are drawn in the page, not on a screen of their own.
          new rspack.NormalModuleReplacementPlugin(
            /\/(?:Story|StoryTitle)$/,
            (resolveData) => {
              if (isAlouette(resolveData.contextInfo.issuer)) {
                const name = resolveData.request.split("/").at(-1) ?? "";
                resolveData.request = fromHere(
                  `./src/story-components/${name}.tsx`,
                );
              }
            },
          ),
        ]);
      },
    },
  },
});
