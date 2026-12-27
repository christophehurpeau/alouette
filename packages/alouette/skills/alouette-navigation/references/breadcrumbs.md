# Breadcrumbs — the trail to the current page

The last crumb rendered is the current page, as plain text; the others are links.
`separator` replaces the caret with another icon element.

```tsx
import { BreadcrumbItem, Breadcrumbs } from "alouette";

<Breadcrumbs onNavigate={router.push}>
  <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
  <BreadcrumbItem href="/reports" label="Reports" />
  <BreadcrumbItem href="/reports/q3" label="Q3" />
</Breadcrumbs>;
```

`onNavigate` receives the pressed crumb's `href`. Without it, native does nothing.
`<Link asChild>` composes here too. Give the last crumb its own `href` anyway: the
trail decides which one is current, by position, and skips `null`, `false` and
`undefined` children:

```tsx
<Breadcrumbs onNavigate={router.push}>
  <BreadcrumbItem href="/" label="Home" />
  <BreadcrumbItem href="/projects" label="Projects" />
  {project && (
    <BreadcrumbItem href={`/projects/${project.id}`} label={project.name} />
  )}
</Breadcrumbs>
```
