// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { mountPreviewCommerce } from "./previewRuntime";
import { emptySession, type PreviewCatalog } from "./commerce";
const catalog: PreviewCatalog = {
  id: "fixture",
  version: 1,
  fictional: true,
  currency: "EUR",
  products: [
    {
      id: "shirt",
      name: "Shirt",
      description: "Cotton",
      collection: "Apparel",
      attributes: { material: "Cotton" },
      imageAssetIds: [],
      variants: [
        { id: "s", options: { size: "S" }, priceMinor: 1999 },
        { id: "l", options: { size: "L" }, priceMinor: 2200 },
      ],
    },
  ],
};
afterEach(() => {
  document.body.innerHTML = "";
});
describe("trusted commerce DOM controller", () => {
  it("requires valid options, adds real preview lines, updates totals and removes them", () => {
    document.body.innerHTML =
      '<main data-product-id="shirt"><label>Size<select data-option="size"><option value="">Choose</option><option>S</option><option>L</option></select></label><span data-product-price></span><input data-product-quantity value="2"><button data-cart-add>Add to cart</button></main><div data-cart-lines></div><p data-cart-subtotal></p><span data-cart-count></span><button data-checkout>Checkout</button>';
    let state = emptySession("site", catalog);
    const cleanup = mountPreviewCommerce(document, catalog, state, (next) => {
      state = next;
    });
    const add = document.querySelector<HTMLButtonElement>("[data-cart-add]")!;
    expect(add.disabled).toBe(true);
    const size = document.querySelector<HTMLSelectElement>("select")!;
    size.value = "S";
    size.dispatchEvent(new Event("change", { bubbles: true }));
    expect(add.disabled).toBe(false);
    add.click();
    expect(state.lines[0]).toEqual({
      productId: "shirt",
      variantId: "s",
      quantity: 2,
    });
    expect(document.querySelector("[data-cart-subtotal]")?.textContent).toBe(
      "€39.98",
    );
    expect(
      document.querySelector<HTMLButtonElement>("[data-checkout]")?.disabled,
    ).toBe(true);
    document.querySelector<HTMLButtonElement>("[data-cart-remove]")!.click();
    expect(state.lines).toEqual([]);
    expect(document.querySelector("[data-cart-count]")?.textContent).toBe("0");
    cleanup();
    add.click();
    expect(state.lines).toEqual([]);
  });
  it("searches actual cards, reports empty results, and clears filters without navigation", () => {
    document.body.innerHTML =
      '<form data-store-search><input name="q"><select name="sort"><option value="featured">Featured</option></select><button data-clear-filters type="button">Reset</button></form><p data-result-count></p><p data-results-empty hidden>No matches</p><div data-product-list><article data-product-card="shirt">Shirt</article></div>';
    const cleanup = mountPreviewCommerce(
      document,
      catalog,
      emptySession("site", catalog),
      () => {},
    );
    const search = document.querySelector<HTMLInputElement>("[name=q]")!;
    search.value = "Missing item";
    search.dispatchEvent(new Event("change", { bubbles: true }));
    expect(
      document.querySelector<HTMLElement>("[data-product-card]")!.hidden,
    ).toBe(true);
    expect(document.querySelector("[data-result-count]")!.textContent).toBe(
      "0 products",
    );
    document.querySelector<HTMLButtonElement>("[data-clear-filters]")!.click();
    expect(search.value).toBe("");
    expect(
      document.querySelector<HTMLElement>("[data-product-card]")!.hidden,
    ).toBe(false);
    cleanup();
  });
});
