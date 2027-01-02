---
title: Getting started
description: What alouette is, how to add it to an Expo or React Native app, and how to have an AI agent do it.
---

# Getting started

alouette is a design system for React Native and the web, styled with
NativeWind v5 and Tailwind CSS v4. One codebase renders on iOS, Android and web,
in light and dark mode.

## Install it

Follow [Installation](./installation.md): it wires the Metro plugin, PostCSS, the
CSS entry, the provider and the fonts. Every step is needed, and a missing one
mostly shows as unstyled components, without an error.

## Have an agent install it

Give your coding agent this prompt:

```text
Add alouette to this app. Follow every step of
https://christophehurpeau.github.io/alouette/installation.md,
then install its skills with the command given there and load
alouette-setup to check the result.
```

Every page of this site also exists in markdown, at the same address ending in
`.md`. They are listed in
[llms.txt](https://christophehurpeau.github.io/alouette/llms.txt).

## Write a first screen

```tsx
import { Box, Button, Text, View } from "alouette";

export function Welcome() {
  return (
    <Box className="surface gap-m">
      <Text className="font-heading-bold text-xl">Ready to sing</Text>
      <View className="flex-row gap-sm">
        <Button accent="neutral" variant="soft" text="Later" />
        <Button text="Start" />
      </View>
    </Box>
  );
}
```

Then read [Layout](./guides/layout.md) for the structure of a screen,
[Theming](./guides/theming.md) for its colors and
[Typography](./guides/typography.md) for its texts.
