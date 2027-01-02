---
title: Getting started
description: Install alouette, a design system for React Native and the web, in an Expo or React Native app.
---

# Getting started

alouette is a design system for iOS, Android and web, styled with NativeWind v5
and Tailwind CSS v4.

## Install

Follow [Installation](./installation.md), or give this prompt to your coding
agent:

```text
Add alouette to this app, following every step of
https://christophehurpeau.github.io/alouette/installation.md
```

## First screen

```tsx
import { Box, Button, Text, View } from "alouette";

export function DeleteProject() {
  return (
    <Box className="surface gap-m">
      <Text className="font-heading-bold text-xl">Delete the project?</Text>
      <View className="flex-row gap-sm">
        <Button accent="neutral" variant="soft" text="Cancel" />
        <Button accent="danger" text="Delete" />
      </View>
    </Box>
  );
}
```

## Next

- [Layout](./guides/layout.md): cards, rows, scrollable screens
- [Theming](./guides/theming.md): accents, light and dark mode
- [Typography](./guides/typography.md): fonts, sizes, text colors

## For agents

[llms.txt](https://christophehurpeau.github.io/alouette/llms.txt) lists the pages.
Each one is also in markdown: add `.md` to its address.
