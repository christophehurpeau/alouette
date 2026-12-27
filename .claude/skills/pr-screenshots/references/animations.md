# Recording an animation

`record:stories` runs the `--step`s on one story, once its `play` is done
(needs `ffmpeg`):

```sh
pnpm -C packages/storybook-native-app record:stories --out <dir> \
  "<storyId>#<Section title>" --step "click:Account" --step "key:Escape"
```

It writes `<story>.gif` for the PR, and `<story>.sheet.png` for you to read: the
frames where something moved, with the time since their step.

- Steps: `click:<name>`, `hover:<name>`, `type:<text>`, `key:<key>`,
  `wait:<ms>`, `<name>` being a control's accessible name. Record a loop with
  `wait` alone.
- `--size <width>x<height>` is the recorded viewport: fit it to the component
  and the panels it opens.
- `--reduced-motion`: the states must change with nothing in between.

Review the sheet:

- It moves from the first frames after a press; nothing for 60ms reads as lag.
- There is an exit, no longer than the entrance.
- Nothing jumps between neighboring frames: reflowed text, a clipped shadow, a
  neighbor snapping into the space left at the unmount.
- A panel grows from its trigger.

For a before / after, build the base branch and record it with
`--static <its storybook-static> --out <dir>/before`, then the same steps with
`--out <dir>/after`. Put the two GIFs side by side in a table.
