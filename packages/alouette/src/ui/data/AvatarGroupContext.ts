import { createContext } from "react";
import type { AvatarVariantProps } from "./avatarVariants";

export interface AvatarGroupContextValue extends Required<
  Pick<AvatarVariantProps, "shape" | "size">
> {
  /** The next avatar, or the "+N", covers the end of this one. */
  covered: boolean;
}

/** What an `AvatarGroup` sets on each of its avatars; `null` outside one. */
export const AvatarGroupContext = createContext<AvatarGroupContextValue | null>(
  null,
);
