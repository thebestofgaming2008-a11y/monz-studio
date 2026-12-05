import { describe, expect, it } from "vitest";
import {
  addToCart,
  availableFilters,
  browseProducts,
  cartTotals,
  emptySession,
  restoreSession,
  setQuantity,
  validateCatalog,
  type PreviewCatalog,
} from "./commerce";
const catalog: PreviewCatalog = {
  id: "qa-only",
  version: 1,
  fictional: true,
  currency: "EUR",
  products: [
    {
      id: "one",
      name: "Cotton shirt",
      description: "Test fixture",
      collection: "Clothes",
      imageAssetIds: [],
      attributes: { material: "Cotton" },
      variants: [
        { id: "small", options: { size: "S" }, priceMinor: 1999 },
        { id: "large", options: { size: "L" }, priceMinor: 2100 },
      ],
    },
    {
      id: "two",
      name: "Travel bag",
      description: "Test fixture",
      collection: "Bags",
      imageAssetIds: [],
      attributes: { material: "Canvas" },
      variants: [{ id: "default", options: {}, priceMinor: 5000 }],
    },
  ],
};
describe("fictional preview commerce", () => {
  it("computes exact totals for distinct variants and supports quantity/removal", () => {
    validateCatalog(catalog);
    let session = addToCart(
      emptySession("site-a", catalog),
      catalog,
      "one",
      "small",
      3,
    );
    session = addToCart(session, catalog, "one", "large");
    expect(cartTotals(session, catalog).subtotalMinor).toBe(8097);
    session = setQuantity(session, catalog, "one", "small", 0);
    expect(cartTotals(session, catalog).subtotalMinor).toBe(2100);
    expect(cartTotals(session, catalog).quantity).toBe(1);
  });
  it("rejects invalid variants and fractional or excessive quantities", () => {
    const session = emptySession("site-a", catalog);
    expect(() => addToCart(session, catalog, "one", "unknown")).toThrow(
      "valid",
    );
    expect(() => addToCart(session, catalog, "one", "small", 1.5)).toThrow();
    expect(() => addToCart(session, catalog, "one", "small", 100)).toThrow();
  });
  it("derives filters and actual result sets, including empty results", () => {
    expect(availableFilters(catalog).attributes.size).toEqual(["S", "L"]);
    expect(
      browseProducts(catalog, {
        search: "SHIRT",
        attributes: { size: "L" },
      }).map((p) => p.id),
    ).toEqual(["one"]);
    expect(
      browseProducts(catalog, {
        collection: "Bags",
        attributes: { size: "L" },
      }),
    ).toEqual([]);
    expect(
      browseProducts(catalog, { sort: "price-desc" }).map((p) => p.id),
    ).toEqual(["two", "one"]);
  });
  it("isolates projects, catalog versions and corrupted persisted state", () => {
    const stored = JSON.stringify(
      addToCart(emptySession("site-a", catalog), catalog, "one", "small"),
    );
    expect(restoreSession(stored, "site-a", catalog).lines).toHaveLength(1);
    expect(restoreSession(stored, "site-b", catalog).lines).toEqual([]);
    expect(
      restoreSession(stored, "site-a", { ...catalog, version: 2 }).lines,
    ).toEqual([]);
    expect(restoreSession("{bad", "site-a", catalog).lines).toEqual([]);
  });
});
