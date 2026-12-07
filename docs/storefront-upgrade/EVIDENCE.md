# Evidence register

Reviewed 2026-11-10. No conversion uplift claimed.

| Pattern | Source | Supported conclusion | Limits | Validation |
|---|---|---|---|---|
| Section-first composition and compatible nested blocks | https://help.shopify.com/en/manual/online-store/themes/theme-structure/sections-and-blocks | Sections and blocks can expose settings and be reordered; allowed block types depend on the section | Product documentation, not conversion evidence; Monz implementation is original | Insert, reorder, edit, save/reload tests pending |
| Keyboard, focus, reflow, contrast, labels | https://www.w3.org/TR/WCAG22/ | Normative accessibility success criteria | Automated checks alone cannot establish conformance | Keyboard/zoom/contrast review pending |
| Asset distribution | https://www.pexels.com/license/ and https://www.pexels.com/terms-of-service/ | Templates are an identified use; standalone redistribution and third-party restrictions still apply | Does not establish all required permissions for any particular asset | Asset-specific records mandatory; zero accepted new photos |

Pending source inspection: Shopify theme uniqueness, Baymard product finding/list/PDP research, web.dev image loading and metrics. Do not label these verified until inspected. Theme-specific claims and decisions must cite a supported record.

Additional source inspection 2026-11-10:
- https://shopify.dev/docs/storefronts/themes/store/requirements — original visual identity, professionally crafted composition and completeness; no evidence of Monz conversion lift.
- https://baymard.com/research/ecommerce-product-lists — product-list/filtering research overview supports attention to finding and comparing products; detailed pattern-specific findings still need individual entries before claiming support.
- https://web.dev/articles/browser-level-image-lazy-loading — native offscreen lazy loading and explicit image dimensions; prioritize initial-viewport imagery. Performance must still be measured in Monz.
- https://stocksnap.io/faq and https://www.stocksnap.io/terms — photos described as CC0, with third-party/property limitations. Individual permissions and visual inspection remain pending; no assets downloaded or admitted.
