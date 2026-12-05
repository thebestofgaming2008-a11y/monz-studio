import {
  addToCart,
  browseProducts,
  cartTotals,
  setQuantity,
  validateCatalog,
  type PreviewCatalog,
  type PreviewSession,
} from "./commerce";

/** Trusted preview behavior on sanitized page DOM. Never evaluates merchant code. */
export function mountPreviewCommerce(
  doc: Document,
  catalog: PreviewCatalog,
  initial: PreviewSession,
  onChange: (state: PreviewSession) => void,
) {
  validateCatalog(catalog);
  let state = initial;
  const money = (amount: number) =>
    new Intl.NumberFormat("en", {
      style: "currency",
      currency: catalog.currency,
    }).format(amount / 100);
  function announce(message: string) {
    let status = doc.querySelector<HTMLElement>("[data-commerce-status]");
    if (!status) {
      status = doc.createElement("p");
      status.dataset.commerceStatus = "";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      doc.body.prepend(status);
    }
    status.textContent = message;
  }
  function productFor(root: HTMLElement) {
    return catalog.products.find((p) => p.id === root.dataset.productId);
  }
  function selection(root: HTMLElement) {
    const product = productFor(root);
    if (!product) return;
    const inputs = [
      ...root.querySelectorAll<HTMLSelectElement>("select[data-option]"),
    ];
    if (!inputs.length)
      return product.variants.length === 1 ? product.variants[0] : undefined;
    if (inputs.some((input) => !input.value)) return;
    return product.variants.find((variant) =>
      inputs.every(
        (input) => variant.options[input.dataset.option!] === input.value,
      ),
    );
  }
  function renderProduct(root: HTMLElement) {
    const product = productFor(root);
    if (!product) return;
    const variant = selection(root);
    root
      .querySelectorAll<HTMLButtonElement>("[data-cart-add]")
      .forEach((button) => {
        button.disabled = !variant;
      });
    root
      .querySelectorAll<HTMLElement>("[data-product-price]")
      .forEach((label) => {
        label.textContent = variant
          ? money(variant.priceMinor)
          : `From ${money(Math.min(...product.variants.map((v) => v.priceMinor)))}`;
      });
  }
  function renderCart() {
    const totals = cartTotals(state, catalog);
    doc.querySelectorAll<HTMLElement>("[data-cart-count]").forEach((node) => {
      node.textContent = String(totals.quantity);
    });
    doc
      .querySelectorAll<HTMLElement>("[data-cart-subtotal]")
      .forEach((node) => {
        node.textContent = money(totals.subtotalMinor);
      });
    doc.querySelectorAll<HTMLElement>("[data-cart-empty]").forEach((node) => {
      node.hidden = !!totals.lines.length;
    });
    doc.querySelectorAll<HTMLElement>("[data-cart-filled]").forEach((node) => {
      node.hidden = !totals.lines.length;
    });
    for (const container of doc.querySelectorAll<HTMLElement>(
      "[data-cart-lines]",
    )) {
      container.replaceChildren(
        ...totals.lines.map((line) => {
          const row = doc.createElement("article");
          row.className = "store-cart-line";
          row.dataset.productId = line.productId;
          row.dataset.variantId = line.variantId;
          const title = doc.createElement("h2");
          title.textContent = line.product.name;
          const options = doc.createElement("p");
          options.textContent = Object.entries(line.variant.options)
            .map(([key, value]) => `${key}: ${value}`)
            .join(" · ");
          const label = doc.createElement("label");
          label.textContent = `Quantity for ${line.product.name}`;
          const input = doc.createElement("input");
          input.type = "number";
          input.min = "1";
          input.max = "99";
          input.step = "1";
          input.value = String(line.quantity);
          input.dataset.cartQuantity = "";
          label.append(input);
          const price = doc.createElement("p");
          price.textContent = money(line.totalMinor);
          const remove = doc.createElement("button");
          remove.type = "button";
          remove.dataset.cartRemove = "";
          remove.textContent = "Remove";
          remove.setAttribute("aria-label", `Remove ${line.product.name}`);
          row.append(title, options, label, price, remove);
          return row;
        }),
      );
    }
    doc.querySelectorAll<HTMLElement>("[data-checkout]").forEach((node) => {
      if (node.tagName === "BUTTON")
        (node as HTMLButtonElement).disabled = true;
      node.setAttribute("aria-disabled", "true");
      node.setAttribute(
        "title",
        "Checkout is disabled inside the editor.",
      );
    });
  }
  function commit(next: PreviewSession) {
    state = next;
    onChange(next);
    renderCart();
  }
  function filterProducts(form: HTMLElement) {
    const search =
      form.querySelector<HTMLInputElement>('[name="q"]')?.value || "";
    const collection =
      form.querySelector<HTMLSelectElement>('[name="collection"]')?.value || "";
    const sortValue =
      form.querySelector<HTMLSelectElement>('[name="sort"]')?.value ||
      "featured";
    const sort = ["featured", "price-asc", "price-desc", "name"].includes(
      sortValue,
    )
      ? (sortValue as "featured" | "price-asc" | "price-desc" | "name")
      : "featured";
    const attributes = Object.fromEntries(
      [...form.querySelectorAll<HTMLSelectElement>("select[data-filter]")]
        .filter((i) => i.value)
        .map((i) => [i.dataset.filter!, i.value]),
    );
    const products = browseProducts(catalog, {
      search,
      collection,
      sort,
      attributes,
    });
    const ids = products.map((p) => p.id);
    for (const list of doc.querySelectorAll<HTMLElement>(
      "[data-product-list]",
    )) {
      const cards = [
        ...list.querySelectorAll<HTMLElement>(":scope > [data-product-card]"),
      ];
      cards.forEach((card) => {
        card.hidden = !ids.includes(card.dataset.productCard!);
      });
      for (const id of ids) {
        const card = cards.find((c) => c.dataset.productCard === id);
        if (card) list.append(card);
      }
    }
    doc.querySelectorAll<HTMLElement>("[data-result-count]").forEach((node) => {
      node.textContent = `${products.length} ${products.length === 1 ? "product" : "products"}`;
    });
    doc
      .querySelectorAll<HTMLElement>("[data-results-empty]")
      .forEach((node) => {
        node.hidden = !!products.length;
      });
  }
  const onClick = (event: Event) => {
    const target = event.target as Element | null;
    const control = target?.closest<HTMLElement>(
      "[data-cart-add],[data-cart-remove],[data-clear-filters],[data-checkout]",
    );
    if (!control) return;
    event.preventDefault();
    try {
      if (control.hasAttribute("data-checkout")) {
        announce("Checkout is disabled inside the editor.");
        return;
      }
      if (control.hasAttribute("data-clear-filters")) {
        const form = control.closest<HTMLFormElement>(
          "form[data-store-search]",
        );
        if (form) {
          form
            .querySelectorAll<HTMLInputElement | HTMLSelectElement>(
              'input[name="q"],select',
            )
            .forEach((input) => {
              input.value = input.name === "sort" ? "featured" : "";
            });
          filterProducts(form);
        }
        return;
      }
      const root = control.closest<HTMLElement>("[data-product-id]");
      if (!root) return;
      const product = productFor(root);
      if (!product)
        throw new Error("This product is not available in this catalog.");
      if (control.hasAttribute("data-cart-remove")) {
        commit(
          setQuantity(state, catalog, product.id, root.dataset.variantId!, 0),
        );
        announce(`${product.name} removed from the bag.`);
      } else {
        const variant = selection(root);
        if (!variant)
          throw new Error("Choose a valid combination of product options.");
        const quantity = Number(
          root.querySelector<HTMLInputElement>("[data-product-quantity]")
            ?.value || 1,
        );
        commit(addToCart(state, catalog, product.id, variant.id, quantity));
        announce(`${product.name} added to the bag.`);
      }
    } catch (error) {
      announce(
        error instanceof Error
          ? error.message
          : "Unable to update the bag.",
      );
    }
  };
  const onChangeInput = (event: Event) => {
    const target = event.target as HTMLInputElement | HTMLSelectElement;
    const form = target.closest<HTMLElement>("form[data-store-search]");
    if (form) filterProducts(form);
    const root = target.closest<HTMLElement>("[data-product-id]");
    if (!root) return;
    if (target.hasAttribute("data-option")) renderProduct(root);
    if (target.hasAttribute("data-cart-quantity")) {
      try {
        commit(
          setQuantity(
            state,
            catalog,
            root.dataset.productId!,
            root.dataset.variantId!,
            Number(target.value),
          ),
        );
      } catch (error) {
        announce(error instanceof Error ? error.message : "Invalid quantity.");
        renderCart();
      }
    }
  };
  const onSubmit = (event: Event) => {
    const form = event.target as HTMLFormElement;
    if (form.matches("form[data-store-search]")) {
      event.preventDefault();
      filterProducts(form);
    }
  };
  doc.addEventListener("click", onClick);
  doc.addEventListener("change", onChangeInput);
  doc.addEventListener("submit", onSubmit);
  doc.querySelectorAll<HTMLElement>("[data-product-id]").forEach(renderProduct);
  doc
    .querySelectorAll<HTMLElement>("form[data-store-search]")
    .forEach(filterProducts);
  renderCart();
  return () => {
    doc.removeEventListener("click", onClick);
    doc.removeEventListener("change", onChangeInput);
    doc.removeEventListener("submit", onSubmit);
  };
}
