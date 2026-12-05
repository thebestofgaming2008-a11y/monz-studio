// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import {
  componentCatalog,
  instantiateSection,
  sectionCatalog,
} from "./sectionCatalog";
import { documentHtml } from "./export";
import { publicationIssues } from "./publication";
describe("section catalog integrity", () => {
  it("contains all 41 distinct identities and 24 nested component identities", () => {
    expect(sectionCatalog).toHaveLength(41);
    expect(new Set(sectionCatalog.map((p) => p.id)).size).toBe(41);
    expect(componentCatalog).toHaveLength(24);
    expect(new Set(componentCatalog.map((p) => p.id)).size).toBe(24);
    const ids = new Set(componentCatalog.map((c) => c.id));
    for (const pattern of sectionCatalog)
      expect(pattern.children.every((id) => ids.has(id))).toBe(true);
  });
  it.each(sectionCatalog)(
    "$name has an editable section and a fresh insertion identity",
    (pattern) => {
      const html = instantiateSection(pattern),
        second = instantiateSection(pattern);
      expect(html).not.toBe(second);
      const doc = new DOMParser().parseFromString(
        documentHtml({ id: pattern.id, name: pattern.name, html, css: "" }),
        "text/html",
      );
      expect(
        doc
          .querySelector("[data-section-key]")
          ?.getAttribute("data-section-key"),
      ).toBe(pattern.id);
      expect(doc.querySelector("script,iframe")).toBeNull();
      expect(doc.querySelector('a[href="#"]')).toBeNull();
    },
  );
  it("keeps unconfigured media and commerce out of published exports", () => {
    for (const id of ["hero-split", "recently-viewed", "purchase-options"]) {
      const pattern = sectionCatalog.find((p) => p.id === id)!;
      expect(
        publicationIssues([{ name: pattern.name, html: pattern.html }]).length,
      ).toBeGreaterThan(0);
    }
  });
});
