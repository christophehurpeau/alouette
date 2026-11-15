# Tooltip — describing an element on hover and focus

A disabled `Button`, `IconButton` or `ActionButton` takes `disabledReason`
and renders this itself, and `TooltipIconButton` shows an icon-only button's
own label. `Tooltip` is for any other element, or for a detail the label does
not carry: a truncated value, what an action will change. Its content is the
element's description, read after its name, so it never repeats the label. It
takes a `render` prop and hands it the props to spread on the described
element:

```tsx
import { Tooltip } from "alouette";

<Tooltip
  content="Archive the project"
  render={(triggerProps) => (
    <IconButton
      {...triggerProps}
      icon={<ArchiveRegularIcon />}
      aria-label="Archive"
    />
  )}
/>;
```

The trigger props carry the hover and focus handlers as well as
`aria-describedby`, so spread them last, or keep the element's own with
`mergeTooltipTriggerProps(ownProps, triggerProps)`, which joins the
descriptions and runs both handlers. `content={null}` renders the element
alone in the same tree, so toggling it never remounts the element. The panel
opens on hover (not on a tap) and on keyboard focus, above the element or below
it when there is no room above, and stays open while the pointer is on it. It
sizes to its content up to 280px whatever the element's width, starting at the
element's left edge, or ending at its right edge near the right of the
viewport, and slides back inside the viewport where neither fits (a centered
element on a phone).
Don't nest two tooltips around one element.

## Choosing the side

`side` asks for one. An element in a vertical strip pinned to an edge of the
screen (a toolbar of toggles down the right edge) takes `side="left"` (or
`"right"` on a left rail): above or below, the panel would cover the
neighbouring toggle. Beside the element, the panel's top edge lines up with
the element's and it slides vertically back inside the viewport. A disabled
`Button`, `IconButton` or `ActionButton`, and `TooltipIconButton` (label and
reason alike), take the same value as `tooltipSide`:

```tsx
<Tooltip
  side="left"
  content="The changes not yet committed"
  render={(triggerProps) => (
    <IconButton {...triggerProps} icon={<GitDiffRegularIcon />} aria-label="Diffs" />
  )}
/>

<TooltipIconButton
  tooltipSide="left"
  icon={<TerminalWindowRegularIcon />}
  aria-label="Terminal"
  disabledReason={terminalUnavailableReason}
  onPress={toggleTerminal}
/>
```

Unset, the panel opens above (below with under 120px above and more below);
`top` is that same choice and `bottom` its mirror. A `left` or `right` without
room for a full 280px panel opens on the opposite side, and above or below the
element when neither has (a centered element on a phone). Native ignores it.

Wrong — a `Tooltip` around a disabled button to move its reason, which nests
a second tooltip around the one the button already renders:

```tsx
<Tooltip side="left" content={reason} render={(triggerProps) => (
  <IconButton {...triggerProps} disabledReason={reason} … />
)} />
```

Correct: `<IconButton tooltipSide="left" disabledReason={reason} … />`.

`describes={false}` shows the panel without describing the element, for
content its accessible name already carries: no `aria-describedby`, no
accessibility hint. `TooltipIconButton` is built on it.

Native has no hover: `Tooltip` shows no panel there and only announces the
content as the element's accessibility hint.

Source: packages/alouette/src/ui/containers/Tooltip.tsx; ui/containers/Tooltip.web.tsx;
ui/containers/mergeTooltipTriggerProps.ts; ui/actions/DisabledReasonTooltip.tsx
