/** The folders above a path, from the root, each with its trailing slash. */
export const getAncestorFolders = (path: string): string[] =>
  [...path.matchAll(/\//gu)].map(({ index }) => path.slice(0, index + 1));

export const getFolders = (paths: readonly string[]): ReadonlySet<string> =>
  new Set(paths.flatMap((path) => getAncestorFolders(path)));

/**
 * Whether a path is also the folder of another: a file replaced by a folder of
 * its name, in a diff. A tree cannot hold both.
 */
export const hasFileAsFolder = (paths: readonly string[]): boolean => {
  const folders = getFolders(paths);
  return paths.some((path) => folders.has(`${path}/`));
};

export const splitPath = (path: string): { name: string; folder: string } => {
  const slash = path.lastIndexOf("/");
  return {
    name: path.slice(slash + 1),
    folder: path.slice(0, Math.max(slash, 0)),
  };
};

/** The path from `folder`, whole when it is not in it. */
export const getPathFrom = (folder: string, path: string): string =>
  folder !== "" && path.startsWith(`${folder}/`)
    ? path.slice(folder.length + 1)
    : path;

interface NextExpandedFoldersParams {
  previousPaths: readonly string[];
  paths: readonly string[];
  expandedFolders: readonly string[];
  initialExpansion: "closed" | "open";
}

/**
 * The folders to open once the paths have changed: one that was there keeps its
 * state, a new one starts as the others did.
 */
export const getNextExpandedFolders = ({
  previousPaths,
  paths,
  expandedFolders,
  initialExpansion,
}: NextExpandedFoldersParams): string[] => {
  const previousFolders = getFolders(previousPaths);
  const expanded = new Set(expandedFolders);
  return [...getFolders(paths)].filter((folder) =>
    previousFolders.has(folder)
      ? expanded.has(folder)
      : initialExpansion === "open",
  );
};
