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
   - Capture every section the change reaches, not only the one it fixes: a
     structural change (a wrapper, a reordered child) moves the other states
     too.

   Review each PNG as the design reviewer before publishing anything: spacing
   rhythm, alignment, what a wrap leaves at a line start or end, and
   consistency with the component's other sections and its siblings. A defect
   sends you back to the component; the PR stays draft until no capture
   shows one.

3. Publish what you looked at with `gh --attach`, which uploads each file as
   GitHub's own attachment (`github.com/user-attachments/assets/…`), as a
   drag and drop in the browser does. Write the PR body to a file in `<dir>`
   with a `## Screenshots` section above the attribution line, one image per
   file under a one-line caption, referenced by its relative path:

   ```md
   `Tooltip Narrow Trigger`: the panel reaches its `max-w-[280px]`.

   ![Tooltip on a small button](./containers-tooltip--tooltip-narrow-trigger-story.png)
   ```

   ```sh
   gh pr edit <pr> --body-file <dir>/body.md \
     --attach <dir>/<file>.png --attach <dir>/<other>.png
   ```

   `gh` rewrites each `./<file>.png` reference to the uploaded URL (paths
   resolve from the body file's directory). Check with `gh pr view <pr>` that
   no `./` reference is left. Never commit screenshots to the repository or to
   a branch.

## No story shows the change

A visual that only appears under interaction (a tooltip, an open menu, a
hover state) is captured only if a story's `play` leaves it in that state when
it ends. When none does, add a story whose `play` asserts the fixed behavior
and ends on it — it is the PR's regression test as well as its screenshot.
Never conclude a change cannot be captured, and never ship a capture that does
not show it.

## Before / after for a fix

Revert the fix in the working tree, capture the story with `--out <dir>/before`
(it builds), restore the fix, then capture with `--out <dir>/after`: the two
files share a name, so the body references `./before/<file>.png` and
`./after/<file>.png`, captioned before and after, attached in one
`gh pr edit`. The `play` asserting the fix fails on the "before" build, so give that
run a story whose `play` does not assert it, or capture it with the assertion
temporarily removed.
