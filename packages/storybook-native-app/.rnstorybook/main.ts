import type { StorybookConfig } from "@storybook/react-native";

const main: StorybookConfig = {
  stories: [
    "../../alouette/src/**/*.stories.@(ts|tsx)",
    "../../alouette-dnd/src/**/*.stories.@(ts|tsx)",
    "../../alouette-editor/src/**/*.stories.@(ts|tsx)",
    "../../alouette-file-tree/src/**/*.stories.@(ts|tsx)",
    "../../alouette-files/src/**/*.stories.@(ts|tsx)",
    "../../alouette-markdown/src/**/*.stories.@(ts|tsx)",
  ],
  deviceAddons: ["@storybook/addon-docs", "@storybook/addon-ondevice-notes"],
};

export default main;
