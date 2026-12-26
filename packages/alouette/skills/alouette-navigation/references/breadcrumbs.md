# Breadcrumbs — the trail to the current page

`Breadcrumbs` is a `navigation` landmark holding `BreadcrumbItem`s from the root
down to the page being viewed. It is not a segmented bar: it has no ground of its
own, wraps between crumbs on a narrow screen, and separates its crumbs with a
caret (`separator` takes another icon element) that stays on its crumb's line.
Every crumb but the last is a `LinkText`, cut to one line with an ellipsis when
longer than the trail; the last one is the current page, rendered as plain text
carrying `aria-current="page"`, which wraps instead.

```tsx
import { BreadcrumbItem, Breadcrumbs } from "alouette";

<Breadcrumbs onNavigate={router.push}>
  <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
  <BreadcrumbItem href="/reports" label="Reports" />
  <BreadcrumbItem href="/reports/q3" label="Q3" />
</Breadcrumbs>;
```

`onNavigate` receives the pressed crumb's `href` and cancels the anchor's own
navigation — routing stays the app's job. Without it (and without an item
`onPress`) the `<a>` navigates on web and native does nothing. `<Link asChild>`
composes here too, injecting the `href` and a `preventDefault`ing `onPress`. Give
the last crumb its own `href` anyway: the trail decides which one is current, by
position.

It is the WAI-ARIA breadcrumb: the landmark holds a list, one item per crumb
(`nav > ul > li` on web). A crumb rendered conditionally leaves no gap — `null`,
`false` and `undefined` children are skipped, so the last crumb rendered is the
current page:

```tsx
<Breadcrumbs onNavigate={router.push}>
  <BreadcrumbItem href="/" label="Home" />
  <BreadcrumbItem href="/projects" label="Projects" />
  {project && (
    <BreadcrumbItem href={`/projects/${project.id}`} label={project.name} />
  )}
</Breadcrumbs>
```

Source: packages/alouette/src/ui/navigation/Breadcrumbs.tsx;
ui/navigation/BreadcrumbItem.tsx
