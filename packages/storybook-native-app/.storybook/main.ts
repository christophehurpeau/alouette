import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: [
    // First, so the guides open the sidebar ahead of the components.
    "../docs/**/*.mdx",
    "../../alouette/src/**/*.stories.@(ts|tsx)",
    "../../alouette-dnd/src/**/*.stories.@(ts|tsx)",
    "../../alouette-editor/src/**/*.stories.@(ts|tsx)",
    "../../alouette-files/src/**/*.stories.@(ts|tsx)",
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
