import { escapeHtml as esc } from "./export";
export type Pattern = {
  id: string;
  name: string;
  category: string;
  purpose: string;
  html: string;
  children: string[];
};
const text = "<p>Add your own description.</p>";
const image =
  '<figure class="mc-media" data-media-required="true"><div role="img" aria-label="Choose an image">Choose an image in Assets</div><figcaption>Add a caption or remove it.</figcaption></figure>';
const action =
  '<a class="mc-action" aria-disabled="true" data-link-review="required">Set a destination</a>';
const card =
  '<article class="mc-card">' +
  image +
  "<h3>Product name</h3><p>Add product details.</p></article>";
const cards = `<div class="mc-grid">${card.repeat(3)}</div>`;
const nav =
  '<nav aria-label="Store navigation"><a aria-disabled="true" data-link-review="required">Collection</a><a aria-disabled="true" data-link-review="required">About</a><a aria-disabled="true" data-link-review="required">Contact</a></nav>';
const details =
  "<details><summary>Your question</summary><p>Add an accurate answer.</p></details>";
const rows =
  '<dl class="mc-specs"><div><dt>Material</dt><dd>Add material</dd></div><div><dt>Dimensions</dt><dd>Add dimensions</dd></div><div><dt>Care</dt><dd>Add care instructions</dd></div></dl>';
const shared = ["rich-text", "image", "button-group", "divider", "spacer"];
function pattern(
  id: string,
  name: string,
  category: string,
  purpose: string,
  content: string,
  children = shared,
): Pattern {
  return {
    id,
    name,
    category,
    purpose,
    children,
    html: `<section class="mc-section mc-${id}" data-section-key="${id}" data-schema-version="1"><div class="mc-wrap">${content}</div></section>`,
  };
}
export const sectionCatalog: Pattern[] = [
  pattern(
    "header-compact",
    "Compact header",
    "Navigation",
    "A compact wordmark and navigation row.",
    `<div class="mc-row"><strong>Store name</strong>${nav}</div>`,
    ["navigation-item", "image"],
  ),
  pattern(
    "header-centered",
    "Centered header",
    "Navigation",
    "A centered wordmark with a separate navigation line.",
    `<div class="mc-center"><h2>Store name</h2>${nav}</div>`,
    ["navigation-item", "image"],
  ),
  pattern(
    "header-category",
    "Category header",
    "Navigation",
    "Separate brand and category navigation levels.",
    `<div class="mc-row"><strong>Store name</strong><span>Browse the collection</span></div><div class="mc-category-nav">${nav}</div>`,
    ["navigation-item"],
  ),
  pattern(
    "announcement",
    "Announcement bar",
    "Navigation",
    "A concise merchant-authored announcement.",
    '<p class="mc-center">Add a current announcement.</p>',
    ["rich-text"],
  ),
  pattern(
    "hero-split",
    "Split editorial",
    "Heroes",
    "Pair an introduction with a substantial image.",
    `<div class="mc-split"><div><p>Collection introduction</p><h1>Tell your story.</h1>${text}${action}</div>${image}</div>`,
  ),
  pattern(
    "hero-photo",
    "Full photograph",
    "Heroes",
    "Lead with a full-width photograph and caption.",
    `${image}<div class="mc-row"><h1>A new perspective.</h1>${action}</div>`,
  ),
  pattern(
    "hero-product",
    "Product spotlight",
    "Heroes",
    "Focus on one product with details alongside it.",
    `<div class="mc-product-spotlight"><h1>Meet your next favorite.</h1>${image}<aside><h2>Product name</h2>${text}${action}</aside></div>`,
  ),
  pattern(
    "hero-mosaic",
    "Campaign mosaic",
    "Heroes",
    "An asymmetric campaign composition.",
    `<div class="mc-mosaic"><div><h1>Make it your own.</h1>${action}</div>${image}${image}</div>`,
  ),
  pattern(
    "hero-category",
    "Category-led hero",
    "Heroes",
    "Offer category paths before a long introduction.",
    `<h1>Find your direction.</h1><div class="mc-grid">${["Category one", "Category two", "Category three"].map((t) => `<article>${image}<h2>${t}</h2>${action}</article>`).join("")}</div>`,
  ),
  pattern(
    "hero-text",
    "Text-led hero",
    "Heroes",
    "A focused typographic introduction.",
    `<div class="mc-reading"><p>Collection introduction</p><h1>A clear statement. A thoughtful collection.</h1>${text}${action}</div>`,
  ),
  pattern(
    "hero-room",
    "Panoramic room",
    "Heroes",
    "Lead with room context and a compact shopping panel.",
    `<div class="mc-panorama">${image}<aside><h1>Objects in context.</h1>${text}${action}</aside></div>`,
  ),
  pattern(
    "hero-video",
    "Video-ready hero",
    "Heroes",
    "A controlled video introduction without autoplay.",
    '<div class="mc-split"><div><h1>A story in motion.</h1><p>Add a licensed video source using element properties.</p></div><video controls preload="none" aria-label="Store introduction"></video></div>',
  ),
  pattern(
    "products-grid",
    "Product grid",
    "Discovery",
    "Comparable products in a regular grid.",
    `<h2>Explore the collection</h2>${cards}`,
    ["product-card", ...shared],
  ),
  pattern(
    "collection-featured",
    "Featured collection",
    "Discovery",
    "A featured introduction beside a product selection.",
    `<div class="mc-split"><aside><h2>Selected for you</h2>${text}${action}</aside>${cards}</div>`,
    ["product-card", ...shared],
  ),
  pattern(
    "category-tiles",
    "Category tiles",
    "Discovery",
    "Image-led category destinations.",
    `<h2>Shop by category</h2><div class="mc-grid">${[1, 2, 3].map((i) => `<article>${image}<h3>Category ${i}</h3>${action}</article>`).join("")}</div>`,
    ["category-card", ...shared],
  ),
  pattern(
    "category-rail",
    "Category rail",
    "Discovery",
    "Compact category links in a wrapping horizontal row.",
    `<nav class="mc-category-rail" aria-label="Categories">${[1, 2, 3, 4].map((i) => `<a aria-disabled="true" data-link-review="required">Category ${i}</a>`).join("")}</nav>`,
    ["category-card", "navigation-item"],
  ),
  pattern(
    "comparison",
    "Comparison list",
    "Discovery",
    "Compare consistent attributes across products.",
    `<h2>Compare the details</h2><div class="mc-grid">${[1, 2, 3].map((i) => `<article><h3>Product ${i}</h3>${image}${rows}</article>`).join("")}</div>`,
    ["product-card", "specification-row"],
  ),
  pattern(
    "shop-look",
    "Shop the look",
    "Discovery",
    "Connect a contextual photograph with related products.",
    `<div class="mc-split">${image}<div><h2>Complete the look</h2>${card}${card}</div></div>`,
    ["product-card", ...shared],
  ),
  pattern(
    "bundle",
    "Curated bundle display",
    "Discovery",
    "Explain a grouping without inventing a discount.",
    `<h2>Better together</h2>${cards}<div class="mc-row"><p>Describe what is included.</p>${action}</div>`,
    ["product-card", ...shared],
  ),
  pattern(
    "recently-viewed",
    "Recently viewed",
    "Discovery",
    "Show products from actual browsing history when connected.",
    '<h2>Recently viewed</h2><div data-commerce-slot="recently-viewed"><p>Your recently viewed products will appear here when a preview catalog is connected.</p></div>',
    ["product-card"],
  ),
  pattern(
    "story-split",
    "Image and story",
    "Editorial",
    "Give a short story room beside an image.",
    `<div class="mc-split">${image}<div><h2>Your story</h2>${text}${action}</div></div>`,
  ),
  pattern(
    "story-alternating",
    "Alternating story",
    "Editorial",
    "Two complementary stories with alternating image placement.",
    `<div class="mc-split"><div><h2>The beginning</h2>${text}</div>${image}</div><div class="mc-split">${image}<div><h2>The details</h2>${text}</div></div>`,
  ),
  pattern(
    "collage",
    "Image collage",
    "Editorial",
    "An image sequence with a concise editorial caption.",
    `<div class="mc-mosaic">${image.repeat(3)}</div><div class="mc-reading"><h2>A closer look</h2>${text}</div>`,
  ),
  pattern(
    "process",
    "Process steps",
    "Editorial",
    "Explain a real process in an ordered sequence.",
    `<h2>How it comes together</h2><ol class="mc-grid">${[1, 2, 3].map((i) => `<li><h3>Step ${i}</h3>${text}</li>`).join("")}</ol>`,
    ["icon-text", ...shared],
  ),
  pattern(
    "material",
    "Material spotlight",
    "Editorial",
    "Pair a detail photograph with material information.",
    `<div class="mc-split"><div><p>In detail</p><h2>Material matters</h2>${rows}</div>${image}</div>`,
    ["specification-row", ...shared],
  ),
  pattern(
    "journal",
    "Journal listing",
    "Editorial",
    "Present articles with useful excerpts.",
    `<h2>From the journal</h2><div class="mc-grid">${[1, 2, 3].map((i) => `<article>${image}<h3>Article ${i}</h3>${text}${action}</article>`).join("")}</div>`,
    ["article-card", ...shared],
  ),
  pattern(
    "product-gallery",
    "Gallery and details",
    "Product detail",
    "A gallery alongside product essentials.",
    `<div class="mc-split"><div>${image.repeat(2)}</div><div><h1>Product name</h1>${text}${rows}</div></div>`,
    ["gallery", "option-selector", "quantity", "price", ...shared],
  ),
  pattern(
    "product-editorial",
    "Editorial product",
    "Product detail",
    "A product story with wide imagery and readable details.",
    `<h1>Product name</h1>${image}<div class="mc-split"><div><h2>Designed with purpose</h2>${text}</div>${rows}</div>`,
    ["gallery", "specification-row", ...shared],
  ),
  pattern(
    "specifications",
    "Specifications",
    "Product detail",
    "Readable labeled attributes.",
    `<div class="mc-reading"><h2>Product specifications</h2>${rows}</div>`,
    ["specification-row", "rich-text"],
  ),
  pattern(
    "purchase-options",
    "Product options",
    "Product detail",
    "An option-focused panel requiring product data.",
    '<div class="mc-reading"><h2>Choose your options</h2><p data-commerce-slot="options">Connect a preview product to configure its actual options.</p><button disabled type="button">Product required</button></div>',
    ["option-selector", "quantity", "price", "availability"],
  ),
  pattern(
    "related-products",
    "Related products",
    "Product detail",
    "A compact set of genuinely related products.",
    `<div class="mc-row"><h2>You may also like</h2>${action}</div>${cards}`,
    ["product-card"],
  ),
  pattern(
    "faq",
    "Frequently asked questions",
    "Support",
    "Answers in native keyboard-accessible disclosures.",
    `<div class="mc-reading"><h2>Questions, answered</h2>${details.repeat(3)}</div>`,
    ["accordion-item", "rich-text"],
  ),
  pattern(
    "service-links",
    "Service links",
    "Support",
    "Provide direct routes to useful information.",
    `<div class="mc-grid">${["Shipping", "Returns", "Contact"].map((t) => `<article><h2>${t}</h2>${text}${action}</article>`).join("")}</div>`,
    ["icon-text", "button-group"],
  ),
  pattern(
    "shipping-info",
    "Shipping information",
    "Support",
    "Merchant-reviewed destinations, charges and delivery information.",
    `<div class="mc-reading" data-policy-review="required"><h2>Shipping</h2><p>Specify actual destinations, costs and delivery information before publishing.</p>${rows}</div>`,
    ["rich-text", "specification-row"],
  ),
  pattern(
    "contact-details",
    "Contact details",
    "Support",
    "Actual contact methods and business information.",
    '<div class="mc-split"><div><h2>Get in touch</h2><p>Add your business contact information.</p></div><address>Business name<br>Contact details</address></div>',
    ["contact-detail", "rich-text"],
  ),
  pattern(
    "campaign-banner",
    "Campaign banner",
    "Calls to action",
    "A compact campaign message with a clear destination.",
    `<div class="mc-row"><div><p>Collection spotlight</p><h2>Discover something new.</h2></div>${action}</div>`,
  ),
  pattern(
    "editorial-callout",
    "Editorial callout",
    "Calls to action",
    "A centered invitation with concise context.",
    `<div class="mc-center mc-reading"><h2>Take a closer look.</h2>${text}${action}</div>`,
  ),
  pattern(
    "contact-form",
    "Contact form",
    "Calls to action",
    "A contact form that stays unavailable until a submission destination exists.",
    '<div class="mc-reading"><h2>Send a message</h2><p>Configure a submission destination before enabling this form.</p><fieldset disabled><legend>Contact form — not connected</legend><label>Name<input name="name" autocomplete="name"></label><label>Email<input type="email" name="email" autocomplete="email"></label><label>Message<textarea name="message"></textarea></label><button type="button" disabled>Submission unavailable</button></fieldset></div>',
    ["form-field", "rich-text"],
  ),
  pattern(
    "footer-compact",
    "Compact footer",
    "Footers",
    "A single compact information row.",
    `<div class="mc-row"><strong>Store name</strong>${nav}</div>`,
    ["navigation-item", "social-links"],
  ),
  pattern(
    "footer-columns",
    "Multi-column footer",
    "Footers",
    "Separate store, navigation and contact information.",
    `<div class="mc-grid"><div><h2>Store name</h2>${text}</div>${nav}<div><h3>Contact</h3><p>Add business details.</p></div></div>`,
    ["navigation-item", "social-links", "contact-detail"],
  ),
  pattern(
    "footer-editorial",
    "Editorial footer",
    "Footers",
    "An expressive final statement with useful navigation below.",
    `<h2 class="mc-footer-statement">Made for your everyday.</h2><div class="mc-row"><p>Store name</p>${nav}</div>`,
    ["navigation-item", "social-links", ...shared],
  ),
];
const componentMarkup: Record<string, [string, string]> = {
  "rich-text": [
    "Rich text",
    "<div><h3>Your heading</h3><p>Add your text.</p></div>",
  ],
  image: ["Image", image],
  video: [
    "Video",
    '<video controls preload="none" aria-label="Video"></video>',
  ],
  "button-group": ["Button group", `<div class="mc-row">${action}</div>`],
  "icon-text": [
    "Icon and text",
    '<div><span aria-hidden="true">→</span><h3>Your heading</h3><p>Add details.</p></div>',
  ],
  "product-card": ["Product card", card],
  "category-card": [
    "Category card",
    `<article>${image}<h3>Category name</h3>${action}</article>`,
  ],
  "article-card": [
    "Article card",
    `<article><h3>Article title</h3>${text}${action}</article>`,
  ],
  gallery: ["Gallery", `<div class="mc-grid">${image.repeat(2)}</div>`],
  "accordion-item": ["Accordion item", details],
  tabs: [
    "Tabs",
    `<div><p>Use disclosures until tab behavior is configured.</p>${details.repeat(2)}</div>`,
  ],
  "specification-row": [
    "Specification row",
    "<dl><dt>Attribute</dt><dd>Value</dd></dl>",
  ],
  "option-selector": [
    "Option selector",
    "<label>Option<select disabled><option>Connect a product first</option></select></label>",
  ],
  quantity: [
    "Quantity",
    '<label>Quantity<input type="number" min="1" value="1" disabled></label>',
  ],
  price: ["Price", '<p data-commerce-slot="price">Connect product pricing</p>'],
  availability: [
    "Availability",
    '<p data-commerce-slot="availability">Availability is not connected.</p>',
  ],
  breadcrumb: [
    "Breadcrumb",
    '<nav aria-label="Breadcrumb"><span>Current page</span></nav>',
  ],
  "navigation-item": [
    "Navigation item",
    '<a aria-disabled="true" data-link-review="required">Link label</a>',
  ],
  badge: ["Badge", '<span class="mc-badge">Label</span>'],
  divider: ["Divider", "<hr>"],
  spacer: ["Spacer", '<div style="height:24px" aria-hidden="true"></div>'],
  "contact-detail": [
    "Contact detail",
    "<address>Add actual contact details.</address>",
  ],
  "form-field": ["Form field", "<label>Your label<input disabled></label>"],
  "social-links": [
    "Social links",
    '<nav aria-label="Social links"><a aria-disabled="true" data-link-review="required">Add profile link</a></nav>',
  ],
};
export const componentCatalog = Object.entries(componentMarkup).map(
  ([id, [name, html]]) => ({ id, name, html }),
);
export function instantiateSection(pattern: Pattern) {
  return pattern.html.replace(
    "<section ",
    `<section data-section-id="section-${crypto.randomUUID()}" data-gjs-name="${esc(pattern.name)}" `,
  );
}
export const catalogCss = `.mc-section{padding:clamp(24px,5vw,72px) 24px}.mc-wrap{max-width:1200px;margin:auto}.mc-wrap h1{font-size:clamp(32px,5vw,64px);line-height:1.08}.mc-wrap h2{font-size:clamp(24px,3vw,40px);line-height:1.15}.mc-wrap p{line-height:1.6}.mc-row,.mc-wrap nav{display:flex;gap:24px;align-items:center;justify-content:space-between;flex-wrap:wrap}.mc-split{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center}.mc-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}.mc-media{margin:0;min-width:0}.mc-media>[role=img]{display:grid;place-items:center;min-height:220px;background:#eff1f5;color:#46536b;padding:24px;text-align:center}.mc-media figcaption{font-size:13px;margin-top:8px}.mc-center{text-align:center}.mc-center nav{justify-content:center}.mc-reading{max-width:680px;margin:auto}.mc-action{display:inline-flex;min-height:44px;align-items:center;padding:12px 20px;border:1px solid currentColor;border-radius:4px}.mc-mosaic{display:grid;grid-template-columns:1.4fr 1fr;gap:24px}.mc-mosaic>:first-child{grid-row:span 2}.mc-product-spotlight{display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:32px;align-items:center}.mc-panorama>.mc-media>[role=img]{min-height:360px}.mc-panorama aside{max-width:520px;margin:24px 0 0 auto}.mc-specs>div{display:flex;justify-content:space-between;gap:24px;padding:12px 0}.mc-specs dd{margin:0}.mc-wrap details{padding:16px 0}.mc-wrap summary{cursor:pointer;min-height:44px}.mc-wrap label{display:grid;gap:8px;margin-block:16px}.mc-wrap input,.mc-wrap textarea,.mc-wrap select{padding:12px;max-width:100%}.mc-wrap video{width:100%;min-height:220px}.mc-footer-statement{font-size:clamp(32px,6vw,84px)!important}.mc-badge{display:inline-block;padding:6px 12px;border-radius:20px;background:#eff1f5;color:#27334b}.mc-category-nav{margin-top:24px}.mc-wrap :focus-visible{outline:3px solid #2459d3;outline-offset:4px}@media(max-width:767px){.mc-split,.mc-grid,.mc-mosaic,.mc-product-spotlight{grid-template-columns:1fr}.mc-mosaic>:first-child{grid-row:auto}.mc-row{align-items:flex-start}.mc-section{padding:32px 20px}.mc-specs>div{flex-wrap:wrap}.mc-panorama>.mc-media>[role=img]{min-height:220px}}@media(prefers-reduced-motion:reduce){.mc-wrap *{animation:none!important;transition:none!important}}`;
