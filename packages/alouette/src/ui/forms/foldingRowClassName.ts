/**
 * Clips the row vertically only, so what a row casts on its sides is not cut
 * while it folds. `clip` rather than `hidden` on web: focusing the field of a
 * row still folded would scroll a `hidden` one.
 */
export const foldingRowClassName = "native:overflow-hidden web:overflow-y-clip";

export const unfoldClassName = "animate-disclose-in";
