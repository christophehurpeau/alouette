/** The files whose path holds the query, whatever the case, as the tree matches them. */
export const searchPaths = (
  paths: readonly string[],
  query: string,
): readonly string[] => {
  const searched = query.trim().replaceAll("\\", "/").toLowerCase();
  return searched === ""
    ? paths
    : paths.filter((path) => path.toLowerCase().includes(searched));
};
