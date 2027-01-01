import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: [
    "../../alouette/src/**/*.stories.@(ts|tsx)",
    "../../alouette-dnd/src/**/*.stories.@(ts|tsx)",
    "../../alouette-editor/src/**/*.stories.@(ts|tsx)",
    "../../alouette-file-tree/src/**/*.stories.@(ts|tsx)",
    "../../alouette-files/src/**/*.stories.@(ts|tsx)",
    "../../alouette-markdown/src/**/*.stories.@(ts|tsx)",
  ],
  addons: ["@storybook/addon-docs"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  typescript: {
    check: false,
  },
  docs: {
    defaultName: "Documentation",
  },
};

export default config;
