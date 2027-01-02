import { fileURLToPath } from "node:url";
import { defineConfig } from "@rspress/core";
import tailwindcss from "@tailwindcss/postcss";
import { renderLlmsTxt } from "./llmsTxt.ts";

function fromHere(path: string): string {
  return fileURLToPath(new URL(path, import.meta.url));
}

const repositoryUrl = "https://github.com/christophehurpeau/alouette";

export default defineConfig({
  root: "website",
  outDir: "generated-docs",
  base: "/alouette/",
  siteOrigin: "https://christophehurpeau.github.io",
  title: "alouette",
  description:
    "A design system for React Native and the web, styled with NativeWind v5 and Tailwind CSS v4.",
  llms: { llmsTxt: renderLlmsTxt },
  head: [
    '<link rel="preconnect" href="https://fonts.googleapis.com">',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chivo+Mono:wght@100..900&family=Sora:wght@100..800&display=swap">',
  ],
  themeConfig: {
    socialLinks: [{ icon: "github", mode: "link", content: repositoryUrl }],
  },
  builderConfig: {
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
        appendPlugins(
          new rspack.NormalModuleReplacementPlugin(
            /^react-native$/,
            (resolveData) => {
              if (
                /[/\\]packages[/\\]alouette(?:-icons)?[/\\]/.test(
                  resolveData.contextInfo.issuer,
                )
              ) {
                resolveData.request = "react-native-css/components";
              }
            },
          ),
        );
      },
    },
  },
});
