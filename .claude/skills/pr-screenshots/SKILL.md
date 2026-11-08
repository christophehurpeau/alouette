---
name: pr-screenshots
description: Capture Storybook stories as PNGs and embed them in a pull request. Use when opening or updating a PR that changes how a component looks, or when asked for screenshots.
---

`pnpm -C packages/storybook-native-app screenshots:stories` builds the static
Storybook, serves it on a random port for the run only, and screenshots stories
with Playwright. Never start a Storybook dev server or a separate static server
for this.

1. Find the story ids: `screenshots:stories --list <filter>` (matches id or
   title).
2. Capture to a directory you keep, then read each PNG:

   ```sh
   pnpm -C packages/storybook-native-app screenshots:stories --out <dir> \
     <storyId> "<storyId>#<Story.Section title>"
   ```

   - Each story is captured once its `play` has run, frozen by Storybook
     (`freeze=finished`): a story whose `play` opens a dialog or a menu is
     captured open. A story whose `play` throws fails the run with the
     assertion's message.
   - `<storyId>` alone is the full page; `#<Section title>` crops to the first
     `Story.Section` with that title, i.e. the light one. Prefer the
     component's Variants story — `<Story>` already renders the light and dark
     modes one under the other — and crop sections of a long one.
   - `--width <px>` (default 1200) for a narrow-viewport shot.

3. Publish what you looked at: the same arguments with `--no-build --upload <pr>`
   commit the files to the orphan branch `pr-assets/<pr>` (chained, never
   force-pushed) and print an `<img>` tag per file, pinned to the commit SHA.
4. Add the tags to a `## Screenshots` section of the PR body, above the
   attribution line, with a one-line caption each.

## No story shows the change

A visual that only appears under interaction (a tooltip, an open menu, a
hover state) is captured only if a story's `play` leaves it in that state when
it ends. When none does, add a story whose `play` asserts the fixed behavior
and ends on it — it is the PR's regression test as well as its screenshot.
Never conclude a change cannot be captured, and never ship a capture that does
not show it.

## Before / after for a fix

Revert the fix in the working tree, capture and upload the story (it builds),
restore the fix, then capture and upload again: two tags, captioned before and
after. The `play` asserting the fix fails on the "before" build, so give that
run a story whose `play` does not assert it, or capture it with the assertion
temporarily removed.
