import { createTV } from "tailwind-variants/lite";
import { twMerge } from "./twMerge";

/**
 * `tv` merging a caller's `className` with alouette's tailwind-merge, so an
 * override on the named scale (`px-sm` over `px-m`) or of a custom utility
 * replaces the component's class instead of resolving by stylesheet order.
 *
 * The lite entry ships no merge tables of its own and calls the injected
 * `twMerge` on every class list it builds (base, variants, slots, `class` and
 * `className`), so merging does not depend on any other `tv` config created in
 * the app.
 */
export const tv = createTV({ twMerge });
