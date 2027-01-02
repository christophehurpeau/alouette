import "./index.css";

// Rspress keeps its `Layout`, which writes the title and the meta of a page,
// and renders these in place of its own.
export * from "@rspress/core/theme-original";
export { DocLayout } from "./DocLayout.tsx";
export { Nav } from "./Nav.tsx";
export { NotFoundLayout } from "./NotFoundLayout.tsx";
