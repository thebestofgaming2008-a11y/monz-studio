/** Fictional preview commerce only. No order, payment, inventory or merchant API. */
export type PreviewVariant = {
  id: string;
  options: Record<string, string>;
  priceMinor: number;
};
export type PreviewProduct = {
  id: string;
  name: string;
  description: string;
  collection: string;
  imageAssetIds: string[];
  variants: PreviewVariant[];
  attributes: Record<string, string>;
};
export type PreviewCatalog = {
  id: string;
  version: number;
  fictional: true;
  currency: string;
  products: PreviewProduct[];
};
export type CartLine = {
  productId: string;
  variantId: string;
  quantity: number;
};
export type PreviewSession = {
  scope: string;
  catalogVersion: number;
  lines: CartLine[];
  recentlyViewed: string[];
};
export function validateCatalog(catalog: PreviewCatalog) {
  if (catalog.fictional !== true || !/^[A-Z]{3}$/.test(catalog.currency))
    throw new Error(
      "Preview catalog must declare fictional data and a currency.",
    );
  if (
    new Set(catalog.products.map((p) => p.id)).size !== catalog.products.length
  )
    throw new Error("Duplicate product ID.");
  for (const product of catalog.products) {
    if (!product.id || !product.name || !product.variants.length)
      throw new Error("Product identity and variants are required.");
    if (
      new Set(product.variants.map((v) => v.id)).size !==
      product.variants.length
    )
      throw new Error("Duplicate variant ID.");
    for (const variant of product.variants)
      if (!Number.isSafeInteger(variant.priceMinor) || variant.priceMinor < 0)
        throw new Error("Prices must be nonnegative integer minor units.");
  }
}
export function sessionScope(projectId: string, catalog: PreviewCatalog) {
  return JSON.stringify([projectId, catalog.id, catalog.version]);
}
export function emptySession(
  projectId: string,
  catalog: PreviewCatalog,
): PreviewSession {
  return {
    scope: sessionScope(projectId, catalog),
    catalogVersion: catalog.version,
    lines: [],
    recentlyViewed: [],
  };
}
function lookup(catalog: PreviewCatalog, productId: string, variantId: string) {
  const product = catalog.products.find((p) => p.id === productId);
  const variant = product?.variants.find((v) => v.id === variantId);
  if (!product || !variant)
    throw new Error("Choose a valid product and variant.");
  return { product, variant };
}
export function setQuantity(
  session: PreviewSession,
  catalog: PreviewCatalog,
  productId: string,
  variantId: string,
  quantity: number,
): PreviewSession {
  const scope: unknown = JSON.parse(session.scope);
  if (
    !Array.isArray(scope) ||
    scope[1] !== catalog.id ||
    scope[2] !== catalog.version ||
    session.catalogVersion !== catalog.version
  )
    throw new Error("Preview session version does not match.");
  lookup(catalog, productId, variantId);
  if (!Number.isSafeInteger(quantity) || quantity < 0 || quantity > 99)
    throw new Error("Use a quantity from 0 to 99.");
  const lines = session.lines.filter(
    (l) => l.productId !== productId || l.variantId !== variantId,
  );
  if (quantity) lines.push({ productId, variantId, quantity });
  return { ...session, lines };
}
export function addToCart(
  session: PreviewSession,
  catalog: PreviewCatalog,
  productId: string,
  variantId: string,
  quantity = 1,
) {
  if (!Number.isSafeInteger(quantity) || quantity < 1)
    throw new Error("Choose a positive whole quantity.");
  const old =
    session.lines.find(
      (l) => l.productId === productId && l.variantId === variantId,
    )?.quantity || 0;
  return setQuantity(session, catalog, productId, variantId, old + quantity);
}
export function cartTotals(session: PreviewSession, catalog: PreviewCatalog) {
  let subtotalMinor = 0,
    quantity = 0;
  const lines = session.lines.map((line) => {
    const { product, variant } = lookup(
      catalog,
      line.productId,
      line.variantId,
    );
    if (
      !Number.isSafeInteger(line.quantity) ||
      line.quantity < 1 ||
      line.quantity > 99
    )
      throw new Error("Invalid cart quantity.");
    const totalMinor = variant.priceMinor * line.quantity;
    if (
      !Number.isSafeInteger(totalMinor) ||
      !Number.isSafeInteger(subtotalMinor + totalMinor)
    )
      throw new Error("Cart total exceeds supported precision.");
    subtotalMinor += totalMinor;
    quantity += line.quantity;
    return { ...line, product, variant, totalMinor };
  });
  return { lines, subtotalMinor, quantity, currency: catalog.currency };
}
export function browseProducts(
  catalog: PreviewCatalog,
  query: {
    search?: string;
    collection?: string;
    attributes?: Record<string, string>;
    sort?: "featured" | "price-asc" | "price-desc" | "name";
  },
) {
  const search = query.search?.trim().toLocaleLowerCase() || "";
  const result = catalog.products.filter(
    (p) =>
      (!search ||
        `${p.name} ${p.description}`.toLocaleLowerCase().includes(search)) &&
      (!query.collection || p.collection === query.collection) &&
      p.variants.some((v) =>
        Object.entries(query.attributes || {}).every(
          ([key, value]) =>
            p.attributes[key] === value || v.options[key] === value,
        ),
      ),
  );
  const price = (p: PreviewProduct) =>
    Math.min(...p.variants.map((v) => v.priceMinor));
  if (query.sort === "price-asc") result.sort((a, b) => price(a) - price(b));
  if (query.sort === "price-desc") result.sort((a, b) => price(b) - price(a));
  if (query.sort === "name")
    result.sort((a, b) => a.name.localeCompare(b.name));
  return result;
}
export function availableFilters(catalog: PreviewCatalog) {
  const attributes: Record<string, Set<string>> = {};
  for (const product of catalog.products)
    for (const [key, value] of [
      ...Object.entries(product.attributes),
      ...product.variants.flatMap((v) => Object.entries(v.options)),
    ]) {
      (attributes[key] ||= new Set()).add(value);
    }
  return {
    collections: [...new Set(catalog.products.map((p) => p.collection))],
    attributes: Object.fromEntries(
      Object.entries(attributes).map(([k, values]) => [k, [...values]]),
    ),
  };
}
export function restoreSession(
  raw: string | null,
  projectId: string,
  catalog: PreviewCatalog,
): PreviewSession {
  const empty = emptySession(projectId, catalog);
  if (!raw) return empty;
  try {
    const parsed = JSON.parse(raw) as PreviewSession;
    if (
      parsed.scope !== empty.scope ||
      parsed.catalogVersion !== catalog.version ||
      !Array.isArray(parsed.lines) ||
      !Array.isArray(parsed.recentlyViewed)
    )
      return empty;
    let result = empty;
    for (const line of parsed.lines)
      result = setQuantity(
        result,
        catalog,
        line.productId,
        line.variantId,
        line.quantity,
      );
    result.recentlyViewed = [...new Set(parsed.recentlyViewed)]
      .filter((id) => catalog.products.some((p) => p.id === id))
      .slice(0, 12);
    return result;
  } catch {
    return empty;
  }
}
