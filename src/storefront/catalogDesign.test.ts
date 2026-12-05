import { describe, expect, it } from "vitest";
import { componentCatalog, sectionCatalog } from "../sectionCatalog";
import { storefrontThemes } from "./storefrontThemes";
import {
  pairwiseDistinctness,
  themeComponentMatrix,
  themeDimensionRecords,
  themeSectionMatrix,
} from "./catalogDesign";

describe("theme-aware catalog design matrix", () => {
  it("covers all 41 sections for all eight new themes", () => {
    expect(sectionCatalog).toHaveLength(41);
    expect(themeSectionMatrix).toHaveLength(storefrontThemes.length * 41);
    expect(themeSectionMatrix.every((entry) => entry.supportedControls.length > 0)).toBe(true);
  });

  it("covers all 24 components for all eight new themes", () => {
    expect(componentCatalog).toHaveLength(24);
    expect(themeComponentMatrix).toHaveLength(storefrontThemes.length * 24);
    expect(themeComponentMatrix.every((entry) => entry.visualDescription.length > 40)).toBe(true);
  });

  it("passes all 28 objective pairwise distinctness comparisons", () => {
    expect(themeDimensionRecords).toHaveLength(8);
    expect(pairwiseDistinctness).toHaveLength(28);
    expect(pairwiseDistinctness.every((pair) => pair.passes)).toBe(true);
    expect(pairwiseDistinctness.every((pair) => pair.differing.length >= 5)).toBe(true);
  });
});
