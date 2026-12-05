/** Shared by the editor export path and the backend publication boundary. */
export function publicationIssues(
  pages: { name: string; html: string }[],
): string[] {
  const checks: [RegExp, string][] = [
    [/\bdata-theme-sample\s*=/i, "contains fictional theme content"],
    [
      /\bdata-(?:theme|policy|link)-review\s*=\s*["']?required\b/i,
      "requires content, policy, or destination review",
    ],
    [/\bdata-media-required\s*=\s*["']?true\b/i, "needs its media configured"],
    [
      /\bdata-commerce-(?:slot|fixture)\s*=/i,
      "depends on unconnected preview commerce",
    ],
  ];
  return pages.flatMap((page) =>
    checks
      .filter(([pattern]) => pattern.test(page.html))
      .map(([, reason]) => `${page.name}: ${reason}.`),
  );
}
