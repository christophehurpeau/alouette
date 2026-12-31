import { type Accent, AccentScope } from "alouette";
import type { CSSProperties, ReactNode } from "react";

interface CapturedAccentProps {
  /** Left out, the accent around the tree. */
  accent?: Accent;
  children: ReactNode;
}

/** Holds the ink of an accent as `--file-tree-<accent>`, whatever scope is under it. */
function CapturedAccent({ accent, children }: CapturedAccentProps): ReactNode {
  const style: CSSProperties & Record<`--${string}`, string> = {
    display: "contents",
    [`--file-tree-${accent ?? "accent"}`]: "var(--color-accent)",
  };
  return (
    <AccentScope accent={accent}>
      <div style={style}>{children}</div>
    </AccentScope>
  );
}

/**
 * The tree is drawn in a shadow root, which classes do not cross and custom
 * properties do: the inks of the statuses are read there under these names.
 */
export function StatusColorsScope({
  children,
}: {
  children: ReactNode;
}): ReactNode {
  return (
    <CapturedAccent>
      <CapturedAccent accent="success">
        <CapturedAccent accent="info">
          <CapturedAccent accent="warning">
            <CapturedAccent accent="danger">
              <AccentScope accent="neutral">{children}</AccentScope>
            </CapturedAccent>
          </CapturedAccent>
        </CapturedAccent>
      </CapturedAccent>
    </CapturedAccent>
  );
}
