---
name: alouette-external-links
description: >
  Send the user to a URL outside the app, in an in-app browser or a new tab:
  ExternalLinkButton, ExternalLinkText inside a sentence, ExternalLink for any
  other component. Load when linking out to external URLs.
sources:
  - packages/alouette/src/expo/ExternalLink.tsx
  - packages/alouette/src/expo/ExternalLink.web.tsx
  - packages/alouette/src/expo/ExternalLink.shared.ts
  - packages/alouette/src/ui/actions/ExternalLinkText.tsx
  - packages/alouette/src/ui/actions/ExternalLinkText.stories.tsx
  - packages/alouette/src/ui/actions/LinkTextFrame.tsx
  - packages/alouette/src/ui/actions/Button.tsx
---

This skill builds on alouette-actions. Read it first for button props.

# alouette + expo-web-browser — External links

`ExternalLinkButton` is a call to action, `ExternalLinkText` a link inside a text
flow. Both open an in-app browser sheet on native and a new tab on web, unless given
an `openLinkBehavior`.

## Setup

```tsx
import { ExternalLinkButton, ExternalLinkText } from "alouette";

<ExternalLinkButton href="https://example.com" text="Open docs" />
<ExternalLinkText href="https://example.com" text="the documentation" />;
```

## Core Patterns

### Inline link vs link button

`ExternalLinkButton` takes every `Button` prop. `ExternalLinkText` wraps with the
`Text` or `Paragraph` around it; `icon={null}` drops its leading arrow.

```tsx
<Paragraph>
  Read <ExternalLinkText size="sm" href={docsUrl} text="the guide" /> first.
</Paragraph>
```

### Wrap any component with explicit per-platform behavior

`ExternalLink` takes the target component via `as`, forwards the remaining props, and
requires `openLinkBehavior`.

```tsx
import { ExternalLink, Button } from "alouette";

<ExternalLink
  as={Button}
  href="https://example.com"
  openLinkBehavior={{ native: "webBrowser", web: "targetBlank" }}
  text="Open"
/>;
```

- `native: "webBrowser"` opens an in-app browser sheet themed with alouette colors.
- `native: "linking"` hands off to the OS browser via `Linking.openURL`.
- `web: "targetBlank"` opens a new tab; `"targetSelf"` navigates in place.

## Common Mistakes

### MEDIUM Calling Linking.openURL directly

Wrong:

```tsx
import { Linking } from "react-native";
<Pressable onPress={() => Linking.openURL(href)} />;
```

Correct:

```tsx
<ExternalLink
  as={Button}
  href={href}
  openLinkBehavior={{ native: "webBrowser", web: "targetBlank" }}
  text="Open"
/>
```

`Linking` loses the in-app browser on native and the real link on web.

### MEDIUM A pressable Text instead of ExternalLinkText

Wrong:

```tsx
<Pressable onPress={() => openUrl(href)}>
  <Text className="underline text-accent">the documentation</Text>
</Pressable>
```

Correct:

```tsx
<ExternalLinkText href={href} text="the documentation" />
```

The hand-rolled version is not announced as a link, and cannot be middle-clicked or
copied on web.
