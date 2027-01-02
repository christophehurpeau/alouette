import type { MouseEvent, ReactNode } from "react";

function stayOnPage(event: MouseEvent<HTMLDivElement>): void {
  const link = (event.target as Element).closest("a");
  if (link?.origin === window.location.origin) event.preventDefault();
}

export interface DemoAreaProps {
  children: ReactNode;
}

/**
 * Around what runs in a page: the in-app links of a header or of a navigation
 * lead to the pages of an app which is not there.
 */
export function DemoArea({ children }: DemoAreaProps): ReactNode {
  return (
    <div className="contents" onClick={stayOnPage}>
      {children}
    </div>
  );
}
