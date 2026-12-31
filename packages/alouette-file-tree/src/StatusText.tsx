import { type Accent, Text, type TextProps } from "alouette";
import type { ReactNode } from "react";
import type { FileTreeProps, FileTreeStatus } from "./fileTree.shared";

const statusAccents: Record<FileTreeStatus, Accent | undefined> = {
  added: "success",
  deleted: "danger",
  ignored: undefined,
  modified: "info",
  renamed: "warning",
  untracked: "success",
};

interface StatusTextProps extends Omit<TextProps, "accent" | "style"> {
  status: FileTreeStatus | undefined;
  statusColors: FileTreeProps["statusColors"];
  className: string;
}

/** A text in the color of a status, `text-sharp` without one. */
export function StatusText({
  status,
  statusColors,
  className,
  ...props
}: StatusTextProps): ReactNode {
  const accent = status && statusAccents[status];
  const color = status && statusColors?.[status];
  const uncoloredInk = status ? "text-muted" : "text-sharp";
  const ink = accent ? "text-accent" : uncoloredInk;
  return (
    <Text
      accent={accent}
      className={`${className} ${ink}`}
      style={color ? { color } : undefined}
      {...props}
    />
  );
}
