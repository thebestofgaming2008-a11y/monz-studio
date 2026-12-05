import { describe, expect, it } from "vitest";
import { validateCatalog } from "./commerce";
import {
  createStorefrontThemePages,
  storefrontPageTypes,
  storefrontThemes,
} from "./storefrontThemes";

describe("storefront theme registry", () => {
  it("defines eight new themes and thirteen presets per theme", () => {
    expect(storefrontThemes).toHaveLength(8);
    expect(storefrontPageTypes).toHaveLength(13);
    expect(
      storefrontThemes.flatMap((theme) =>
        createStorefrontThemePages(theme, `test-${theme.id}`, true),
      ),
    ).toHaveLength(104);
  });

  it.each(storefrontThemes)("renders every preset for $name", (theme) => {
    const pages = createStorefrontThemePages(theme, `test-${theme.id}`, true);
    expect(pages.map((page) => page.type)).toEqual(storefrontPageTypes);
    expect(new Set(pages.map((page) => page.id)).size).toBe(13);
    expect(pages.every((page) => page.html.includes(`data-theme-id="${theme.id}"`))).toBe(true);
    expect(pages.every((page) => page.css.includes("@media(max-width:767px)"))).toBe(true);
    expect(pages.find((page) => page.type === "campaign")?.html).toContain(
      'data-section-key="campaign"',
    );
  });

  it("gives every theme a structurally different home and product treatment", () => {
    const homes = storefrontThemes.map((theme) => ({
      order: theme.homeOrder.join("|"),
      variant: theme.variant,
    }));
    expect(new Set(homes.map((home) => home.order)).size).toBe(8);
    expect(new Set(homes.map((home) => home.variant)).size).toBe(8);
    for (const theme of storefrontThemes) {
      const pages = createStorefrontThemePages(theme, `test-${theme.id}`, true);
      expect(pages.find((page) => page.type === "home")?.html).toContain(
        `data-theme-variant="${theme.variant}"`,
      );
      expect(pages.find((page) => page.type === "product")?.html).toContain(
        'data-section-key="product-gallery"',
      );
    }
  });

  it.each(storefrontThemes)("validates $name fictional commerce fixtures", (theme) => {
    expect(() => validateCatalog(theme.catalog)).not.toThrow();
    expect(theme.catalog.fictional).toBe(true);
    expect(theme.catalog.products.length).toBeGreaterThanOrEqual(4);
  });
});
