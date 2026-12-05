/** Release inventory is deliberately separate from the four legacy themes. */
export const storefronts = [
  ["form-field", "Form & Field"],
  ["still-form", "Still Form"],
  ["room-object", "Room / Object"],
  ["daily-ritual", "Daily Ritual"],
  ["northline-supply", "Northline Supply"],
  ["arc-alloy", "Arc & Alloy"],
  ["motion-practice", "Motion Practice"],
  ["made-nearby", "Made Nearby"],
] as const;
export const presetTypes = [
  "home",
  "collection",
  "product",
  "search",
  "cart",
  "about",
  "contact",
  "faq",
  "shipping",
  "returns",
  "not-found",
  "content",
  "campaign",
] as const;
export const reviewWidths = [1440, 1024, 768, 390, 320] as const;
export const dimensions = [
  "composition",
  "imagery",
  "typography",
  "navigation",
  "cards",
  "spacing",
  "color",
  "sections",
  "mobile",
  "motion",
] as const;
export type Dimension = (typeof dimensions)[number];
export type Permission = "allowed" | "prohibited" | "unclear";
export type AssetRights = {
  id: string;
  source: string;
  creator: string;
  license: string;
  licenseEvidence: string;
  reviewedAt: string;
  attribution: string;
  attributionLocations: string[];
  permissions: Record<
    "builder" | "theme" | "export" | "commercialSite",
    Permission
  >;
  restrictions: string[];
  thirdPartyRights: Permission;
  usedBy: string[];
};
export function assetIssues(asset: AssetRights): string[] {
  const issues: string[] = [];
  for (const key of [
    "source",
    "creator",
    "license",
    "licenseEvidence",
    "reviewedAt",
  ] as const)
    if (!asset[key].trim()) issues.push(`${asset.id}: missing ${key}`);
  for (const use of ["builder", "theme", "export", "commercialSite"] as const) {
    const permission = asset.permissions?.[use];
    if (permission !== "allowed")
      issues.push(`${asset.id}: ${use} ${permission}`);
  }
  if (asset.thirdPartyRights !== "allowed")
    issues.push(`${asset.id}: third-party rights ${asset.thirdPartyRights}`);
  if (asset.attribution && !asset.attributionLocations.length)
    issues.push(`${asset.id}: attribution placement missing`);
  return issues;
}
export const reviewCases = storefronts.flatMap(([theme]) =>
  presetTypes.flatMap((page) =>
    reviewWidths.map((width) => ({
      id: `${theme}/${page}/${width}`,
      theme,
      page,
      width,
    })),
  ),
);
export type ReviewResult = {
  id: string;
  build: string;
  browser: string;
  fixtureVersion: string;
  fullPage: string;
  initialViewport: string;
  keyStates: string[];
  checks: Record<
    | "hierarchy"
    | "images"
    | "layout"
    | "content"
    | "interactions"
    | "accessibility",
    "pass" | "fail" | "unreviewed"
  >;
  failures: { description: string; resolution?: string; retest?: string }[];
};
export function reviewIssues(result: ReviewResult): string[] {
  const issues: string[] = [];
  for (const key of [
    "build",
    "browser",
    "fixtureVersion",
    "fullPage",
    "initialViewport",
  ] as const)
    if (!result[key]) issues.push(`${result.id}: missing ${key}`);
  for (const check of [
    "hierarchy",
    "images",
    "layout",
    "content",
    "interactions",
    "accessibility",
  ] as const) {
    const status = result.checks?.[check];
    if (status !== "pass") issues.push(`${result.id}: ${check} ${status}`);
  }
  if (result.failures.some((f) => !f.resolution || !f.retest))
    issues.push(`${result.id}: unresolved failure`);
  return issues;
}
export function distinctnessIssues(differences: Dimension[]): string[] {
  const distinct = new Set(differences);
  return [
    ...(distinct.size < 5
      ? ["Fewer than five substantive dimensions differ."]
      : []),
    ...(!distinct.has("composition") ? ["Page composition must differ."] : []),
    ...(!["navigation", "cards", "sections"].some((d) =>
      distinct.has(d as Dimension),
    )
      ? ["Navigation, cards, or section structure must differ."]
      : []),
  ];
}
