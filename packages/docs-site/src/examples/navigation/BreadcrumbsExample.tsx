import { BreadcrumbItem, Breadcrumbs } from "alouette";
import { HouseRegularIcon } from "alouette-icons/phosphor-icons/House";
import type { ReactNode } from "react";

/** Stands for the `push` of the app's router, called with the `href`. */
function navigate(): void {}

export function BreadcrumbsExample(): ReactNode {
  return (
    <Breadcrumbs onNavigate={navigate}>
      <BreadcrumbItem href="/" label="Home" icon={<HouseRegularIcon />} />
      <BreadcrumbItem href="/projects" label="Projects" />
      <BreadcrumbItem href="/projects/website" label="Website" />
    </Breadcrumbs>
  );
}
