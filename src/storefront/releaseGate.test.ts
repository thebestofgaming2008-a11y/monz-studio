import { describe, it, expect } from "vitest";
import {
  assetIssues,
  distinctnessIssues,
  reviewCases,
  reviewIssues,
  type AssetRights,
  type ReviewResult,
} from "./releaseGate";
describe("release evidence gates", () => {
  it("accounts for 520 unique cases including all eight campaigns", () => {
    expect(reviewCases).toHaveLength(520);
    expect(new Set(reviewCases.map((c) => c.id)).size).toBe(520);
    expect(reviewCases.filter((c) => c.page === "campaign")).toHaveLength(40);
  });
  it("does not accept commercial permission instead of redistribution rights", () => {
    const asset: AssetRights = {
      id: "photo",
      source: "https://example.invalid/photo",
      creator: "Creator",
      license: "License",
      licenseEvidence: "licenses/photo.txt",
      reviewedAt: "2026-11-10",
      attribution: "Creator",
      attributionLocations: [],
      permissions: {
        builder: "unclear",
        theme: "allowed",
        export: "prohibited",
        commercialSite: "allowed",
      },
      restrictions: [],
      thirdPartyRights: "unclear",
      usedBy: ["form-field"],
    };
    expect(assetIssues(asset)).toHaveLength(4);
  });
  it("rejects palette swaps and repeated structure", () => {
    expect(
      distinctnessIssues([
        "color",
        "typography",
        "imagery",
        "spacing",
        "motion",
      ]),
    ).toHaveLength(2);
    expect(
      distinctnessIssues([
        "composition",
        "cards",
        "spacing",
        "mobile",
        "imagery",
      ]),
    ).toEqual([]);
  });
  it("never converts missing or unresolved visual evidence into a pass", () => {
    const result: ReviewResult = {
      id: "form-field/home/390",
      build: "",
      browser: "",
      fixtureVersion: "",
      fullPage: "",
      initialViewport: "",
      keyStates: [],
      checks: {
        hierarchy: "unreviewed",
        images: "fail",
        layout: "pass",
        content: "pass",
        interactions: "unreviewed",
        accessibility: "unreviewed",
      },
      failures: [{ description: "Cropped primary action" }],
    };
    expect(reviewIssues(result)).toHaveLength(10);
  });
});
