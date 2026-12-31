import { createContext, use } from "react";

const TagGroupContext = createContext(false);

export const TagGroupContextProvider = TagGroupContext.Provider;

/** Whether the tag is an item of a `TagGroup`'s list, and announced as one. */
export function useIsInTagGroup(): boolean {
  return use(TagGroupContext);
}
