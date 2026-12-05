import { escapeHtml as esc } from "./export";

export const pageTypes = [
  "home",
  "collection",
  "product",
  "search",
  "cart",
  "content",
  "about",
  "contact",
  "faq",
  "shipping",
  "returns",
  "not-found",
] as const;
export type PageType = (typeof pageTypes)[number];
export const pageNames: Record<PageType, string> = {
  home: "Home",
  collection: "Collection",
  product: "Product",
  search: "Search",
  cart: "Cart",
  content: "Journal",
  about: "Our story",
  contact: "Contact",
  faq: "Help",
  shipping: "Shipping",
  returns: "Returns",
  "not-found": "404",
};
export const colorRoles = [
  "pageBg",
  "surface",
  "surfaceRaised",
  "textPrimary",
  "textSecondary",
  "textMuted",
  "borderSubtle",
  "borderStrong",
  "brandPrimary",
  "brandSecondary",
  "actionPrimary",
  "actionPrimaryText",
  "actionSecondary",
  "success",
  "warning",
  "error",
  "focusRing",
  "overlay",
] as const;
export type Tokens = Record<(typeof colorRoles)[number], string>;
export type ThemeSettings = {
  colors: Tokens;
  displayFont: string;
  bodyFont: string;
  width: number;
  density: number;
  radius: number;
  header: "compact" | "expressive";
  footer: "compact" | "columns";
  card: "plain" | "raised";
};
export type Theme = {
  id: string;
  name: string;
  version: number;
  description: string;
  storeTypes: string;
  visualDirection: string;
  photography: string;
  settings: ThemeSettings;
  products: string[];
  headline: string;
  intro: string;
  evidenceLevel: "Research-informed";
  evidenceSources: string[];
  evidenceRecords: unknown[];
  createdAt: string;
};
const colors = (
  bg: string,
  ink: string,
  muted: string,
  accent: string,
  secondary: string,
): Tokens => ({
  pageBg: bg,
  surface: bg,
  surfaceRaised: "#ffffff",
  textPrimary: ink,
  textSecondary: muted,
  textMuted: muted,
  borderSubtle: "#d2cfc6",
  borderStrong: muted,
  brandPrimary: accent,
  brandSecondary: secondary,
  actionPrimary: ink,
  actionPrimaryText: bg,
  actionSecondary: bg,
  success: "#24613b",
  warning: "#785300",
  error: "#a02335",
  focusRing: accent,
  overlay: "#161b22",
});
const settings = (
  palette: Tokens,
  displayFont: string,
  width: number,
  density: number,
  radius: number,
  header: ThemeSettings["header"] = "compact",
  footer: ThemeSettings["footer"] = "columns",
): ThemeSettings => ({
  colors: palette,
  displayFont,
  bodyFont: "Arial, sans-serif",
  width,
  density,
  radius,
  header,
  footer,
  card: "plain",
});
const evidenceSources = [
  "https://baymard.com/research/ecommerce-product-lists",
  "https://baymard.com/research/product-page",
  "https://www.w3.org/TR/WCAG22/",
];
const shared = {
  version: 1,
  evidenceLevel: "Research-informed" as const,
  evidenceSources,
  evidenceRecords: [],
  createdAt: "2026-11-10",
};
export const themes: Theme[] = [
  {
    ...shared,
    id: "atelier",
    name: "Atelier",
    description: "An editorial frame for objects with a point of view.",
    storeTypes: "Fashion · Accessories · Design",
    visualDirection:
      "Asymmetric spreads, oversized serif typography, quiet borders and tall product studies.",
    photography:
      "Art-directed product crops on paper tones. Replace original abstract studies with your own cleared photography.",
    settings: settings(
      colors("#f4f0e8", "#282721", "#625d54", "#82452e", "#e2d7c8"),
      "Georgia, serif",
      1280,
      80,
      0,
      "expressive",
      "compact",
    ),
    products: ["Fold tote", "Arc vessel", "Studio cup", "Everyday tote"],
    headline: "Objects for the everyday.",
    intro:
      "A considered edit of accessories and objects. Explore the collection, one detail at a time.",
  },
  {
    ...shared,
    id: "good-goods",
    name: "Good Goods",
    description: "Clear choices. Useful details. Room for the product.",
    storeTypes: "Essentials · Beauty · Everyday goods",
    visualDirection:
      "Centered introductions, round product stages, balanced grids and compact information.",
    photography:
      "Consistent front-facing product images on light neutral backgrounds.",
    settings: settings(
      colors("#fafbf7", "#203d31", "#506153", "#365f42", "#e2ebd6"),
      "Arial, sans-serif",
      1200,
      64,
      20,
    ),
    products: ["Daily tote", "Desk vessel", "Morning cup", "Carry tote"],
    headline: "Meet your everyday edit.",
    intro:
      "Simple objects for your daily routine. Find your category and take a closer look.",
  },
  {
    ...shared,
    id: "field-supply",
    name: "Field Supply",
    description: "A useful kit, with the specifications up front.",
    storeTypes: "Outdoor · Tools · Technical goods",
    visualDirection:
      "Utility navigation, numbered categories, structured specifications and wide landscape studies.",
    photography:
      "Use-context imagery and detailed close-ups. Do not imply unverified performance.",
    settings: settings(
      colors("#eeeee5", "#213b36", "#52615a", "#925012", "#d7dfd0"),
      "Verdana, sans-serif",
      1360,
      56,
      4,
    ),
    products: ["Utility carryall", "Field vessel", "Camp cup", "Gear bag"],
    headline: "Start with the right kit.",
    intro:
      "Explore equipment by use, compare the details, and build your own collection.",
  },
  {
    ...shared,
    id: "sunday-market",
    name: "Sunday Market",
    description: "A welcoming little world of home and gifting.",
    storeTypes: "Home · Gifts · Crafts",
    visualDirection:
      "Warm paper, expressive serif headings, offset tiles and gentle curved image frames.",
    photography:
      "Warm natural light, simple maker details and generous context.",
    settings: settings(
      colors("#fff8ed", "#603323", "#735846", "#9a422d", "#f0d8af"),
      "Georgia, serif",
      1240,
      72,
      28,
      "compact",
      "compact",
    ),
    products: ["Market bag", "Small vase", "Morning cup", "Everyday bag"],
    headline: "A little joy, thoughtfully chosen.",
    intro:
      "Objects for the table, the shelf, and the people you love. Find something that feels like you.",
  },
];
export const fontChoices = [
  "Arial, sans-serif",
  "Georgia, serif",
  "Verdana, sans-serif",
  "Trebuchet MS, sans-serif",
  "Courier New, monospace",
];
export const sectionRegistry = [
  {
    key: "hero",
    name: "Introduction",
    fields: ["eyebrow", "heading", "copy", "cta", "href", "image", "alt"],
    variants: ["editorial", "centered", "utility", "campaign"],
  },
  {
    key: "categories",
    name: "Category routes",
    fields: ["heading", "links"],
    variants: ["tiles", "numbered"],
  },
  {
    key: "products",
    name: "Product discovery",
    fields: ["heading", "items"],
    variants: ["plain", "raised"],
  },
  {
    key: "story",
    name: "Image and story",
    fields: ["heading", "copy", "image", "alt", "href"],
    variants: ["split", "offset"],
  },
  {
    key: "details",
    name: "Product details",
    fields: ["heading", "copy", "specifications"],
    variants: ["table", "columns"],
  },
  {
    key: "faq",
    name: "Questions and answers",
    fields: ["heading", "questions"],
    variants: ["accordion"],
  },
  {
    key: "policies",
    name: "Policy links",
    fields: ["heading", "copy", "links"],
    variants: ["inline"],
  },
  {
    key: "cta",
    name: "Collection invitation",
    fields: ["heading", "copy", "cta", "href"],
    variants: ["centered"],
  },
] as const;
export function contrast(a: string, b: string) {
  const lum = (h: string) => {
    const v = h.replace("#", "");
    if (!/^[\da-f]{6}$/i.test(v)) return NaN;
    const c = [0, 2, 4]
      .map((i) => parseInt(v.slice(i, i + 2), 16) / 255)
      .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    return c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
  };
  const x = lum(a),
    y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
export function contrastWarnings(s: ThemeSettings) {
  return [
    ["Body text", "textPrimary", "pageBg"],
    ["Supporting text", "textSecondary", "pageBg"],
    ["Muted text", "textMuted", "pageBg"],
    ["Primary action", "actionPrimaryText", "actionPrimary"],
    ["Secondary action", "textPrimary", "actionSecondary"],
  ].flatMap(([name, a, b]) =>
    contrast(s.colors[a as keyof Tokens], s.colors[b as keyof Tokens]) < 4.5
      ? [name + " needs at least 4.5:1 contrast."]
      : [],
  );
}
export function themeCss(theme: Theme, instance: string, s = theme.settings) {
  const r = `.mt-${instance}`;
  const rules: Record<string, string> = {
    "": `${Object.entries(s.colors)
      .map(([k, v]) => `--${k}:${v}`)
      .join(
        ";",
      )};--display:${s.displayFont};--body:${s.bodyFont};--space:${s.density}px;--radius:${s.radius}px;background:var(--pageBg);color:var(--textPrimary);font:16px/1.6 var(--body);min-height:100vh;display:flex;flex-direction:column`,
    " > main": "flex:1",
    " *": "box-sizing:border-box;min-width:0",
    " h1, & h2, & h3":
      "font-family:var(--display);font-weight:400;line-height:1.08;letter-spacing:-.035em;margin:0 0 24px;overflow-wrap:anywhere",
    " h1": "font-size:clamp(38px,5.8vw,80px)",
    " h2": "font-size:clamp(28px,3.4vw,48px)",
    " h3": "font-size:clamp(20px,2vw,26px)",
    " p": "max-width:65ch;margin:0 0 24px",
    " a": "color:inherit;text-underline-offset:5px",
    " a:focus-visible, & button:focus-visible, & summary:focus-visible, & input:focus-visible":
      "outline:3px solid var(--focusRing);outline-offset:5px",
    " button, & input, & select": "font:inherit",
    " img": "display:block;width:100%;height:auto;object-fit:cover",
    " .mt-wrap": `width:min(calc(100% - 48px),${s.width}px);margin-inline:auto`,
    " section": "padding:var(--space) 0",
    " .mt-kicker":
      "font:600 12px/1.5 var(--body);letter-spacing:.13em;text-transform:uppercase;margin-bottom:24px;color:var(--textSecondary)",
    " .mt-muted": "color:var(--textSecondary)",
    " .mt-header": "padding:24px 0;position:relative;background:var(--surface)",
    " .mt-header-inner":
      "display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap",
    " .mt-wordmark":
      "font:600 26px/1 var(--display);text-decoration:none;letter-spacing:-.04em",
    " .mt-nav": "display:flex;align-items:center;gap:28px;flex-wrap:wrap",
    " .mt-nav a":
      "text-decoration:none;display:inline-flex;align-items:center;min-height:44px;font-size:14px",
    " .mt-mobile": "display:none",
    " .mt-menu-trigger":
      "background:transparent;color:inherit;border:1px solid currentColor;border-radius:var(--radius);min-height:44px;padding:8px 16px;cursor:pointer",
    " .mt-mobile-popover":
      "inset:16px 16px auto auto;width:min(360px,calc(100% - 32px));max-height:calc(100dvh - 32px);overflow:auto;margin:0;padding:24px;border:1px solid var(--borderStrong);border-radius:var(--radius);background:var(--surface);color:var(--textPrimary)",
    " .mt-mobile-popover:not(:popover-open)": "display:none",
    " .mt-mobile-popover .mt-nav": "margin-top:16px",
    " summary": "cursor:pointer;min-height:44px;padding:12px 0",
    " .mt-btn":
      "display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:12px 24px;background:var(--actionPrimary);color:var(--actionPrimaryText);border:1px solid var(--actionPrimary);border-radius:var(--radius);text-decoration:none;font-size:14px;font-weight:600;text-align:center;cursor:pointer",
    " .mt-btn-secondary":
      "background:var(--actionSecondary);color:var(--textPrimary)",
    " .mt-actions": "display:flex;gap:12px;flex-wrap:wrap;align-items:center",
    " .mt-hero-grid":
      "display:grid;grid-template-columns:1fr 1.1fr;gap:64px;align-items:center",
    " .mt-art":
      "aspect-ratio:4/5;max-height:560px;object-fit:cover;border-radius:var(--radius);background:var(--brandSecondary)",
    " .mt-grid":
      "display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px",
    " .mt-card": "position:relative",
    " .mt-card-image":
      "aspect-ratio:1;object-fit:cover;border-radius:var(--radius);background:var(--brandSecondary);margin-bottom:16px",
    " .mt-card a": "text-decoration:none",
    " .mt-card h3":
      "font:500 17px/1.4 var(--body);letter-spacing:0;margin:0 0 6px",
    " .mt-card p": "font-size:13px;color:var(--textSecondary);margin:0",
    " .mt-section-title":
      "display:flex;justify-content:space-between;gap:24px;align-items:baseline;margin-bottom:24px;flex-wrap:wrap",
    " .mt-section-title h2": "margin:0",
    " .mt-categories":
      "display:grid;grid-template-columns:repeat(3,1fr);gap:24px",
    " .mt-category":
      "display:block;text-decoration:none;padding:32px;background:var(--brandSecondary);border-radius:var(--radius);min-height:160px",
    " .mt-category small": "display:block;margin-bottom:32px",
    " .mt-story": "background:var(--brandSecondary)",
    " .mt-story-grid":
      "display:grid;grid-template-columns:1fr 1fr;gap:64px;align-items:center",
    " .mt-story img": "aspect-ratio:4/3;border-radius:var(--radius)",
    " .mt-reading": "max-width:720px;margin-inline:auto",
    " .mt-reading h2": "font-size:28px;margin-top:40px",
    " .mt-reading li": "margin-bottom:12px",
    " .mt-note":
      "padding:20px 24px;background:var(--brandSecondary);border-radius:var(--radius);margin:24px 0;font-size:14px",
    " .mt-product":
      "display:grid;grid-template-columns:1.3fr 1fr;gap:64px;align-items:start",
    " .mt-gallery": "display:grid;grid-template-columns:1fr 1fr;gap:16px",
    " .mt-gallery img:first-child": "grid-column:1/-1",
    " .mt-gallery img":
      "aspect-ratio:1;object-fit:cover;border-radius:var(--radius)",
    " .mt-gallery figure": "margin:0",
    " .mt-gallery figcaption": "font-size:13px;margin-top:8px",
    " .mt-price": "font-size:24px",
    " .mt-options": "display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 24px",
    " .mt-options span":
      "border:1px solid var(--borderStrong);padding:8px 16px;border-radius:var(--radius)",
    " .mt-disabled":
      "opacity:1;cursor:not-allowed;background:var(--brandSecondary);color:var(--textSecondary);border-color:transparent",
    " .mt-breadcrumb":
      "font-size:13px;margin-bottom:32px;display:flex;gap:8px;flex-wrap:wrap",
    " .mt-footer":
      "background:var(--textPrimary);color:var(--pageBg);padding:56px 0 24px",
    " .mt-footer-grid":
      "display:grid;grid-template-columns:2fr 1fr 1fr;gap:48px",
    " .mt-footer nav":
      "display:flex;flex-direction:column;align-items:start;gap:8px",
    " .mt-footer a": "min-height:40px;display:inline-flex;align-items:center",
    " .mt-footer h2": "font-size:32px",
    " .mt-footer a:focus-visible": "outline-color:var(--pageBg)",
    " .mt-footer small": "display:block;margin-top:48px;opacity:.85",
    " details": "padding:8px 0;border-bottom:1px solid var(--borderSubtle)",
    " details p": "padding-top:16px",
    " table": "width:100%;border-collapse:collapse;text-align:left",
    " th, & td":
      "padding:16px 8px;border-bottom:1px solid var(--borderSubtle);vertical-align:top",
    " .mt-skip":
      "position:absolute;left:24px;top:-100px;z-index:10;padding:12px;background:var(--actionPrimary);color:var(--actionPrimaryText)",
    " .mt-skip:focus": "top:12px",
    " .mt-preview-note":
      "font:13px/1.5 var(--body);background:var(--textPrimary);color:var(--pageBg);text-align:center;padding:10px 20px",
  };
  let css = Object.entries(rules)
    .map(([q, v]) => `${r}${q.replace(/&/g, r)}{${v}}`)
    .join("\n");
  if (theme.id === "atelier")
    css += `${r} .mt-hero-grid{grid-template-columns:.85fr 1.15fr;align-items:center}${r} .mt-hero h1{font-size:clamp(44px,6vw,72px)}${r} .mt-hero .mt-art{border-radius:50% 50% 0 0}${r} .mt-card-image{aspect-ratio:3/4}`;
  if (theme.id === "good-goods")
    css += `${r} .mt-hero-grid{grid-template-columns:1fr;text-align:center;gap:40px}${r} .mt-hero p{margin-inline:auto}${r} .mt-hero .mt-actions{justify-content:center}${r} .mt-hero .mt-art{aspect-ratio:3/1;max-height:350px;object-fit:contain}${r} .mt-hero h1{font-weight:600;max-width:850px;margin-inline:auto}${r} .mt-card-image{border-radius:50%}${r} h2{font-weight:600}`;
  if (theme.id === "field-supply")
    css += `${r} .mt-header a:focus-visible,${r} .mt-header summary:focus-visible{outline-color:var(--pageBg)}${r} .mt-header{background:var(--textPrimary);color:var(--pageBg)}${r} .mt-hero h1{text-transform:uppercase;font-weight:700;letter-spacing:-.05em}${r} .mt-hero-grid{grid-template-columns:1.1fr 1fr}${r} .mt-hero .mt-art{aspect-ratio:5/4}${r} .mt-category{background:transparent;border-top:2px solid var(--textPrimary);border-radius:0;padding-left:0}${r} .mt-card-image{aspect-ratio:5/4}${r} h2{font-weight:700}`;
  if (theme.id === "sunday-market")
    css += `${r} .mt-hero{text-align:center}${r} .mt-hero-grid{grid-template-columns:1fr 1fr}${r} .mt-hero .mt-art{border-radius:50% 50% 24px 24px;transform:rotate(2deg);width:94%;margin:auto}${r} .mt-hero .mt-actions{justify-content:center}${r} .mt-category:nth-child(2){border-radius:80px 80px 24px 24px}${r} .mt-card:nth-child(even){padding-top:32px}${r} .mt-card-image{aspect-ratio:4/5}`;
  if (s.header === "expressive")
    css += `${r} .mt-header-inner{flex-direction:column}${r} .mt-wordmark{font-size:40px}`;
  if (s.footer === "compact")
    css += `${r} .mt-footer-grid{grid-template-columns:1fr}${r} .mt-footer nav{flex-direction:row;flex-wrap:wrap;gap:24px}`;
  if (s.card === "raised")
    css += `${r} .mt-card{padding:16px;background:var(--surfaceRaised);border-radius:var(--radius);color:var(--textPrimary)}`;
  css += `@media(max-width:991px){${r} .mt-hero-grid,${r} .mt-product,${r} .mt-story-grid{gap:32px}${r} .mt-grid{grid-template-columns:repeat(2,1fr)}}@media(max-width:767px){${r}{--space:${Math.round(s.density * 0.7)}px}${r} .mt-wrap{width:calc(100% - 32px)}${r} .mt-hero-grid,${r} .mt-product,${r} .mt-story-grid{grid-template-columns:1fr;gap:32px}${r} .mt-hero h1{font-size:clamp(38px,11vw,60px)}${r} .mt-hero .mt-art{max-height:460px;aspect-ratio:5/4;transform:none}${r} .mt-grid{gap:24px 16px}${r} .mt-categories{grid-template-columns:1fr}${r} .mt-category{min-height:100px;padding:24px}${r} .mt-category small{margin-bottom:12px}${r} .mt-footer-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}${r} .mt-footer-grid>div:first-child{grid-column:1/-1}${r} .mt-footer nav{flex-direction:column;gap:4px}${r} .mt-footer a{min-height:44px}${r} .mt-footer small{margin-top:32px}${r} .mt-desktop{display:none}${r} .mt-mobile{display:block;width:auto}${r} .mt-mobile .mt-nav{flex-direction:column;align-items:stretch;gap:0}${r} .mt-header-inner{gap:12px;align-items:center;flex-direction:row}${r} .mt-header{padding:20px 0}${r} .mt-card:nth-child(even){padding-top:0}${r} .mt-card h3{font-size:16px}${r} .mt-actions>*{max-width:100%}}@media(prefers-reduced-motion:reduce){${r} *{transition:none!important;animation:none!important;scroll-behavior:auto!important}}`;
  return css;
}
const art = (t: Theme, n = 0) => `/themes/${t.id}-${n % 3}.svg`;
export function sectionHtml(
  key: string,
  t: Theme,
  ids: Record<PageType, string>,
  sample: boolean,
) {
  const link = (p: PageType) => `#page:${ids[p]}`;
  const image = (n = 0, cls = "mt-art", eager = false) =>
    `<img class="${cls}" src="${art(t, n)}" alt="${esc(t.name)} abstract object study ${n + 1}; replace with product photography" width="800" height="900" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
  const cards = t.products
    .map(
      (name, i) =>
        `<article class="mt-card"><a href="${link("product")}">${image(i, "mt-card-image")}<h3>${sample ? esc(name) : "Your product " + (i + 1)}</h3></a><p>${sample ? "Sample product · €" + [48, 32, 64, 28][i] : "Add product details"}</p></article>`,
    )
    .join("");
  switch (key) {
    case "hero":
      return `<section class="mt-hero"><div class="mt-wrap mt-hero-grid"><div><p class="mt-kicker">${sample ? "The " + esc(t.name) + " edit" : "Your collection"}</p><h1>${sample ? esc(t.headline) : "Introduce your collection."}</h1><p>${sample ? esc(t.intro) : "Describe what you sell and help visitors find the right place to start."}</p><div class="mt-actions"><a class="mt-btn" href="${link("collection")}">Explore the collection</a><a href="${link("about")}">Our story</a></div></div>${image(0, "mt-art", true)}</div></section>`;
    case "categories":
      return `<section><div class="mt-wrap"><div class="mt-section-title"><h2>Find your next favourite</h2><a href="${link("collection")}">View collection</a></div><div class="mt-categories">${["The everyday edit", "Objects & accessories", "Explore everything"].map((x, i) => `<a class="mt-category" href="${link("collection")}"><small>0${i + 1} / EXPLORE</small><h3>${x}</h3><span>View collection →</span></a>`).join("")}</div></div></section>`;
    case "products":
      return `<section><div class="mt-wrap"><div class="mt-section-title"><h2>${sample ? "In the collection" : "Your product edit"}</h2><a href="${link("collection")}">View all products</a></div>${sample ? "" : '<p class="mt-note">Product placeholders. Connect a catalog before offering products for sale.</p>'}<div class="mt-grid">${cards}</div></div></section>`;
    case "story":
      return `<section class="mt-story"><div class="mt-wrap mt-story-grid">${image(2)}<div><p class="mt-kicker">A closer look</p><h2>${sample ? "There’s more in the details." : "Tell the story behind your work."}</h2><p>${sample ? "Make room for materials, process, and the details that help someone choose. This fictional store illustrates an editorial layout." : "Share your actual materials, process, and useful product details here. Add only claims you can substantiate."}</p><a href="${link("about")}">Read our story →</a></div></div></section>`;
    case "details":
      return `<section><div class="mt-wrap mt-reading"><h2>Details that matter</h2><table><caption>Product information to supply</caption><tbody>${["Materials", "Dimensions", "Care", "Compatibility"].map((x) => `<tr><th scope="row">${x}</th><td>Add verified ${x.toLowerCase()} information</td></tr>`).join("")}</tbody></table></div></section>`;
    case "faq":
      return `<section><div class="mt-wrap mt-reading"><h2>A little help</h2>${["Where can I find delivery information?", "How do returns work?", "How can I get in touch?"].map((x, i) => `<details><summary>${x}</summary><p><a href="${link((["shipping", "returns", "contact"] as PageType[])[i])}">Visit ${["shipping information", "returns information", "our contact page"][i]}</a> for details supplied by the store.</p></details>`).join("")}</div></section>`;
    case "policies":
      return `<section><div class="mt-wrap mt-section-title"><h2>Good to know</h2><div class="mt-actions"><a href="${link("shipping")}">Shipping information</a><a href="${link("returns")}">Returns information</a><a href="${link("contact")}">Contact us</a></div></div></section>`;
    default:
      return `<section><div class="mt-wrap mt-reading"><p class="mt-kicker">Keep exploring</p><h2>Find something for you.</h2><p>Take a closer look at the collection.</p><a class="mt-btn" href="${link("collection")}">Explore the collection</a></div></section>`;
  }
}
export function createThemePages(t: Theme, instance: string, sample = false) {
  const ids = Object.fromEntries(
    pageTypes.map((p) => [p, `${instance}-${p}`]),
  ) as Record<PageType, string>;
  const link = (p: PageType) => `#page:${ids[p]}`;
  const nav = `<a href="${link("collection")}">Collection</a><a href="${link("about")}">Our story</a><a href="${link("search")}">Search</a><a href="${link("cart")}">Cart</a>`;
  const header = `<a class="mt-skip" href="#${instance}-main">Skip to content</a><header class="mt-header"><div class="mt-wrap mt-header-inner"><a class="mt-wordmark" href="${link("home")}">${sample ? t.name : "Your store"}</a><nav class="mt-nav mt-desktop" aria-label="Main navigation">${nav}</nav><div class="mt-mobile"><button type="button" class="mt-menu-trigger" popovertarget="${instance}-menu">Menu</button><nav id="${instance}-menu" class="mt-mobile-popover" popover="auto" aria-label="Mobile navigation"><button type="button" class="mt-menu-trigger" popovertarget="${instance}-menu" popovertargetaction="hide">Close menu</button><div class="mt-nav">${nav}</div></nav></div></div></header>`;
  const footer = `<footer class="mt-footer"><div class="mt-wrap"><div class="mt-footer-grid"><div><h2>${sample ? t.name : "Your store"}</h2><p>${sample ? t.description : "Add a short introduction to your store."}</p></div><nav aria-label="Explore"><a href="${link("collection")}">Collection</a><a href="${link("about")}">Our story</a><a href="${link("content")}">Journal</a></nav><nav aria-label="Information"><a href="${link("contact")}">Contact</a><a href="${link("faq")}">Help</a><a href="${link("shipping")}">Shipping</a><a href="${link("returns")}">Returns</a></nav></div><small>${sample ? "Fictional sample store · no purchases or submissions" : "Add your business information before publishing."}</small></div></footer>`;
  const section = (key: string, i = 0) =>
    sectionHtml(key, t, ids, sample).replace(
      "<section",
      `<section data-section-key="${key}" data-schema-version="1" data-section-id="${instance}-${key}-${i}" data-variant="${t.id}"`,
    );
  const reading = (heading: string, body: string) =>
    `<section data-section-key="content" data-schema-version="1"><div class="mt-wrap mt-reading"><h1>${heading}</h1>${body}</div></section>`;
  const content: Record<PageType, string> = {
    home: (
      {
        atelier: ["hero", "story", "products", "categories", "policies"],
        "good-goods": ["hero", "categories", "products", "faq", "policies"],
        "field-supply": [
          "hero",
          "categories",
          "products",
          "details",
          "policies",
        ],
        "sunday-market": [
          "hero",
          "products",
          "story",
          "categories",
          "cta",
          "policies",
        ],
      }[t.id] || ["hero", "products", "policies"]
    )
      .map((key, i) => section(key, i))
      .join(""),
    collection:
      reading(
        "The collection",
        `<p class="mt-kicker">Explore / Collection</p><p>${sample ? "Four sample products illustrate this collection." : "Introduce this collection and the products it contains."}</p><p class="mt-note">${sample ? "Preview catalog only. Search, filters, sorting, and purchases are not connected." : "No product catalog is connected. Add an integration before enabling filters, sorting, or purchasing."}</p>`,
      ) + section("products"),
    product:
      `<section data-section-key="product" data-schema-version="1"><div class="mt-wrap"><nav class="mt-breadcrumb" aria-label="Breadcrumb"><a href="${link("home")}">Home</a><span>/</span><a href="${link("collection")}">Collection</a></nav><div class="mt-product"><div class="mt-gallery">${[0, 1, 2].map((n) => `<img src="${art(t, n)}" width="800" height="900" alt="Abstract product study ${n + 1} of 3; supply product photography" ${n ? 'loading="lazy"' : 'fetchpriority="high"'}>`).join("")}</div><div><p class="mt-kicker">${sample ? "Sample product" : "Product details"}</p><h1>${sample ? t.products[0] : "Your product name"}</h1><p class="mt-price">${sample ? "€48 · Sample price" : "Price unavailable"}</p><p>${sample ? "This fictional product demonstrates the layout. Its images, options and price are not a live offer." : "Describe what this product is, who it is for, and the details that help someone choose."}</p><p>Options</p><div class="mt-options"><span>${sample ? "Natural · sample" : "Options unavailable"}</span></div><button class="mt-btn mt-disabled" disabled>Add to cart unavailable</button><p class="mt-note">No commerce provider is connected. Inventory, variants and checkout are unavailable.</p><div class="mt-actions"><a href="${link("shipping")}">Shipping</a><a href="${link("returns")}">Returns</a></div></div></div></div></section>` +
      section("details") +
      section("faq"),
    search: reading(
      "Find your next favourite.",
      `<p>Search is unavailable until a product catalog is connected.</p><div class="mt-actions"><a class="mt-btn" href="${link("collection")}">Browse the collection</a><a href="${link("contact")}">Ask a question</a></div>`,
    ),
    cart: reading(
      "Your cart",
      `<p>No shopping cart is connected to this store.</p><p class="mt-note">Checkout, shipping costs, taxes, and payment collection are unavailable. No order will be placed.</p><a class="mt-btn" href="${link("collection")}">Explore the collection</a>`,
    ),
    content: reading(
      "A closer look",
      `<p class="mt-kicker">Journal / Add your own article</p><p>Use this page to share useful, original editorial content.</p><h2>Start with what matters</h2><p>Describe the subject in your own words. Include factual details, clear headings, and supporting imagery.</p><h2>Details worth sharing</h2><ul><li>Add a useful detail.</li><li>Explain its relevance to your reader.</li><li>Link to the next useful destination.</li></ul><a href="${link("collection")}">Explore the collection</a>`,
    ),
    about:
      reading(
        "Our story",
        `<p class="mt-kicker">Introduce your business</p><p>Share who you are, what you make or curate, and why it matters to your customers.</p><h2>Your approach</h2><p>Add your real process, materials, and people. Replace these prompts with your own story before publishing.</p>`,
      ) + section("story"),
    contact: reading(
      "Let’s talk.",
      `<p>Add the contact details your customers can use, including your business email and support hours.</p><p class="mt-note">No contact endpoint is configured. This page does not collect or send messages.</p><h2>Need a quick answer?</h2><div class="mt-actions"><a href="${link("faq")}">Visit help</a><a href="${link("shipping")}">Shipping information</a><a href="${link("returns")}">Returns information</a></div>`,
    ),
    faq:
      reading(
        "How can we help?",
        "<p>Find useful answers and information from the store.</p>",
      ) +
      section("faq") +
      section("policies"),
    shipping: reading(
      "Shipping information",
      `<p class="mt-kicker">Merchant-supplied policy · review required</p><p>Replace this structure with accurate terms for your business. No shipping promise is provided by this theme.</p>${["Destinations", "Shipping costs", "Processing and delivery", "Tracking and support"].map((x) => `<h2>${x}</h2><p>Add your reviewed ${x.toLowerCase()} information.</p>`).join("")}<a href="${link("contact")}">Contact the store</a>`,
    ),
    returns: reading(
      "Returns information",
      `<p class="mt-kicker">Merchant-supplied policy · review required</p><p>Supply terms appropriate to your business and jurisdiction. This template does not establish a return right or guarantee.</p>${["Eligibility", "Requesting a return", "Costs and refunds", "Exceptions and support"].map((x) => `<h2>${x}</h2><p>Add your reviewed ${x.toLowerCase()} information.</p>`).join("")}<a href="${link("contact")}">Contact the store</a>`,
    ),
    "not-found": reading(
      "This page has moved on.",
      `<p>Find your way back to the collection or start again from the homepage.</p><div class="mt-actions"><a class="mt-btn" href="${link("home")}">Back to home</a><a href="${link("collection")}">Browse collection</a></div>`,
    ),
  };
  return pageTypes.map((type) => ({
    id: ids[type],
    name: `${t.name} · ${pageNames[type]}`,
    html: `<div class="mt-${instance}" data-theme-id="${t.id}" data-theme-instance="${instance}" data-theme-version="1" data-theme-settings="${esc(JSON.stringify(t.settings))}" ${sample ? 'data-theme-sample="true"' : 'data-theme-review="required"'}>${sample ? '<div class="mt-preview-note">Theme preview · fictional sample content · commerce is not connected</div>' : ""}${header}<main id="${instance}-main">${content[type]}</main>${footer}</div>`,
    css: themeCss(t, instance),
    type,
  }));
}
