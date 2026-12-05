import { escapeHtml as esc } from "../export";
import {
  createThemePages,
  pageNames,
  pageTypes,
  type Theme,
  type ThemeSettings,
  type Tokens,
} from "../themes";
import type { PreviewCatalog, PreviewProduct } from "./commerce";
import { createDesignedThemePages } from "./themeRenderer";

export const storefrontPageTypes = [...pageTypes, "campaign"] as const;
export type StorefrontPageType = (typeof storefrontPageTypes)[number];
export const storefrontPageNames: Record<StorefrontPageType, string> = {
  ...pageNames,
  campaign: "Campaign / landing",
};

type ThemeVariant =
  | "editorial"
  | "precise"
  | "architectural"
  | "bold"
  | "technical"
  | "intimate"
  | "active"
  | "tactile";

export type StorefrontTheme = Theme & {
  generation: "storefront-v3";
  category: string;
  variant: ThemeVariant;
  assetPath: string;
  assetCount: number;
  displayFace: string;
  bodyFace: string;
  productNoun: string;
  categoryLabels: [string, string, string];
  homeOrder: string[];
  catalog: PreviewCatalog;
};

const colors = (
  pageBg: string,
  textPrimary: string,
  textSecondary: string,
  brandPrimary: string,
  brandSecondary: string,
  surfaceRaised = "#ffffff",
): Tokens => ({
  pageBg,
  surface: pageBg,
  surfaceRaised,
  textPrimary,
  textSecondary,
  textMuted: textSecondary,
  borderSubtle: `${textPrimary}2b`,
  borderStrong: `${textPrimary}70`,
  brandPrimary,
  brandSecondary,
  actionPrimary: textPrimary,
  actionPrimaryText: pageBg,
  actionSecondary: brandSecondary,
  success: "#24613b",
  warning: "#785300",
  error: "#a02335",
  focusRing: brandPrimary,
  overlay: "#111111",
});

const settings = (
  palette: Tokens,
  displayFont: string,
  bodyFont: string,
  width: number,
  density: number,
  radius: number,
  header: ThemeSettings["header"] = "compact",
  footer: ThemeSettings["footer"] = "columns",
  card: ThemeSettings["card"] = "plain",
): ThemeSettings => ({
  colors: palette,
  displayFont,
  bodyFont,
  width,
  density,
  radius,
  header,
  footer,
  card,
});

const variant = (
  id: string,
  label: string,
  priceMinor: number,
  options: Record<string, string>,
) => ({ id: `${id}-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, options, priceMinor });

function product(
  id: string,
  name: string,
  description: string,
  collection: string,
  priceMinor: number,
  image: number,
  attributes: Record<string, string>,
  optionName = "Style",
  optionValues: string[] = ["Standard"],
): PreviewProduct {
  return {
    id,
    name,
    description,
    collection,
    imageAssetIds: [`image-${image}.jpg`],
    attributes,
    variants: optionValues.map((value, index) =>
      variant(id, value, priceMinor + index * 400, { [optionName]: value }),
    ),
  };
}

const catalog = (id: string, products: PreviewProduct[]): PreviewCatalog => ({
  id: `${id}-storefront-catalog`,
  version: 1,
  fictional: true,
  currency: "EUR",
  products,
});

const evidenceSources = [
  "https://baymard.com/research/homepage-and-category-usability",
  "https://baymard.com/research/ecommerce-product-lists",
  "https://baymard.com/research-articles/current-state-ecommerce-product-page-ux",
  "https://www.w3.org/TR/WCAG22/",
];

const shared = {
  version: 3,
  generation: "storefront-v3" as const,
  evidenceLevel: "Research-informed" as const,
  evidenceSources,
  evidenceRecords: [],
  createdAt: "2026-11-11",
};

export const storefrontThemes: StorefrontTheme[] = [
  {
    ...shared,
    id: "form-field",
    name: "Form & Field",
    category: "Apparel",
    variant: "editorial",
    description: "Editorial apparel with outfit-led discovery and fit information up front.",
    storeTypes: "Apparel · Accessories · Editorial collections",
    visualDirection: "Asymmetric campaign spreads, tall product studies, visible sizes, and alternating editorial rhythm.",
    photography: "Full-body, garment-detail, and tactile fabric crops. Keep one item consistent across a product gallery.",
    assetPath: "/storefront-v3-assets/form-field",
    assetCount: 4,
    displayFace: "Monz Bodoni",
    bodyFace: "Monz Instrument",
    settings: settings(colors("#F4F1EA", "#20211E", "#625D55", "#543A43", "#D9D2C7"), '"Monz Bodoni", Georgia, serif', '"Monz Instrument", Arial, sans-serif', 1320, 88, 0, "expressive", "columns"),
    products: ["Fold shirt", "Field trouser", "Column jacket", "Soft carry"],
    productNoun: "piece",
    categoryLabels: ["Clothing", "Accessories", "The edit"],
    headline: "Clothes with room to move.",
    intro: "A considered collection shaped around proportion, material, and everyday wear.",
    homeOrder: ["hero", "categories", "look", "products", "fit", "story", "journal"],
    catalog: catalog("form-field", [
      product("ff-shirt", "Fold shirt", "A crisp overshirt with a relaxed cut.", "Clothing", 9200, 1, { Material: "Cotton", Fit: "Relaxed" }, "Size", ["XS", "S", "M", "L"]),
      product("ff-trouser", "Field trouser", "A straight trouser with a clean, easy line.", "Clothing", 11800, 2, { Material: "Wool blend", Fit: "Straight" }, "Size", ["S", "M", "L"]),
      product("ff-jacket", "Column jacket", "A structured layer with a regular fit.", "Clothing", 17600, 3, { Material: "Twill", Fit: "Regular" }, "Size", ["S", "M", "L"]),
      product("ff-carry", "Soft carry", "A tactile everyday carry piece.", "Accessories", 6800, 4, { Material: "Textile", Fit: "One size" }),
    ]),
  },
  {
    ...shared,
    id: "still-form",
    name: "Still Form",
    category: "Beauty",
    variant: "precise",
    description: "A calm routine-led system for clear product use and ingredient detail.",
    storeTypes: "Beauty · Skincare · Personal care",
    visualDirection: "Ordered modules, restrained labels, square product stages, and precise informational hierarchy.",
    photography: "Crisp studio and texture details with high-key light; no medical or efficacy imagery.",
    assetPath: "/storefront-v3-assets/still-form",
    assetCount: 1,
    displayFace: "Monz Newsreader",
    bodyFace: "Monz Manrope",
    settings: settings(colors("#F7F7F3", "#24272A", "#54666B", "#31545B", "#DCE9E9"), '"Monz Newsreader", Georgia, serif', '"Monz Manrope", Arial, sans-serif', 1180, 72, 14),
    products: ["Quiet serum", "Mineral mist", "Daily balm", "Evening oil"],
    productNoun: "formula",
    categoryLabels: ["Cleanse", "Prepare", "Finish"],
    headline: "A routine, made legible.",
    intro: "Explore personal-care products by step, texture, and format.",
    homeOrder: ["hero", "routine", "products", "ingredients", "steps", "faq", "journal"],
    catalog: catalog("still-form", [
      product("sf-cleanse", "Quiet serum", "A lightweight serum for a simple daily routine.", "Treat", 2400, 1, { Format: "Serum", Step: "Treat" }, "Size", ["30 ml", "50 ml"]),
      product("sf-mist", "Mineral mist", "A fine facial mist with clear usage details.", "Prepare", 2800, 2, { Format: "Mist", Step: "Prepare" }, "Size", ["50 ml", "100 ml"]),
      product("sf-balm", "Daily balm", "A comfortable finishing balm.", "Finish", 3200, 3, { Format: "Balm", Step: "Finish" }, "Size", ["30 ml", "60 ml"]),
      product("sf-oil", "Evening oil", "A facial oil designed for an evening routine.", "Finish", 3600, 4, { Format: "Oil", Step: "Finish" }, "Size", ["30 ml"]),
    ]),
  },
  {
    ...shared,
    id: "room-object",
    name: "Room / Object",
    category: "Interiors",
    variant: "architectural",
    description: "Architectural homewares with room context, material, dimensions, and scale.",
    storeTypes: "Furniture · Homewares · Interior objects",
    visualDirection: "Panoramic rooms, broad gutters, material bands, quiet captions, and object-scale specifications.",
    photography: "Room-scale context paired with isolated objects and honest material detail.",
    assetPath: "/storefront-v3-assets/room-object",
    assetCount: 2,
    displayFace: "Monz Cormorant",
    bodyFace: "Monz Work",
    settings: settings(colors("#F1EEE8", "#292824", "#646154", "#73735C", "#D7D0C4"), '"Monz Cormorant", Georgia, serif', '"Monz Work", Arial, sans-serif', 1380, 104, 0),
    products: ["Oak chair", "Arc lounge", "Stone lamp", "Quiet shelf"],
    productNoun: "object",
    categoryLabels: ["Living", "Lighting", "Objects"],
    headline: "Objects understood in space.",
    intro: "A collection presented through rooms, materials, and useful dimensions.",
    homeOrder: ["panorama", "rooms", "scene", "products", "materials", "story", "journal"],
    catalog: catalog("room-object", [
      product("ro-table", "Oak chair", "A solid wood chair with a compact profile.", "Living", 42000, 1, { Material: "Oak", Room: "Living" }, "Finish", ["Natural", "Dark"]),
      product("ro-chair", "Arc lounge", "A lounge chair with generous proportions.", "Living", 68000, 2, { Material: "Textile", Room: "Living" }, "Finish", ["Charcoal", "Linen"]),
      product("ro-lamp", "Stone lamp", "An ambient lamp with a mineral surface.", "Lighting", 29000, 3, { Material: "Stone", Room: "Living" }, "Finish", ["Pale", "Mineral"]),
      product("ro-shelf", "Quiet shelf", "A simple wall shelf for books and objects.", "Objects", 18000, 4, { Material: "Ash", Room: "Study" }, "Finish", ["Clear"]),
    ]),
  },
  {
    ...shared,
    id: "daily-ritual",
    name: "Daily Ritual",
    category: "Coffee & food",
    variant: "bold",
    description: "Warm, quick-to-shop food and coffee merchandising with useful preparation detail.",
    storeTypes: "Coffee · Pantry · Specialty food",
    visualDirection: "Bold type blocks, compact pack cards, warm imagery, and practical preparation modules.",
    photography: "Serving moments, ingredients, and packaging-free food detail without origin or health claims.",
    assetPath: "/storefront-v3-assets/daily-ritual",
    assetCount: 3,
    displayFace: "Monz Fraunces",
    bodyFace: "Monz DM Sans",
    settings: settings(colors("#FFF9EF", "#2F211C", "#6F5145", "#A64C35", "#E9B84D"), '"Monz Fraunces", Georgia, serif', '"Monz DM Sans", Arial, sans-serif', 1260, 72, 18, "compact", "columns", "raised"),
    products: ["Morning roast", "Soft decaf", "Cocoa blend", "Pour set"],
    productNoun: "pack",
    categoryLabels: ["Coffee", "Pantry", "Brew gear"],
    headline: "Make a good morning easier.",
    intro: "Fictional pantry staples arranged around format, flavor notes, and preparation.",
    homeOrder: ["hero", "categories", "products", "brew", "story", "recipes", "support"],
    catalog: catalog("daily-ritual", [
      product("dr-morning", "Morning roast", "A balanced coffee with editable roast details.", "Coffee", 1600, 1, { Format: "Whole bean", Roast: "Medium" }, "Pack", ["250 g", "1 kg"]),
      product("dr-decaf", "Soft decaf", "A light-roast decaffeinated coffee.", "Coffee", 1700, 2, { Format: "Whole bean", Roast: "Light" }, "Pack", ["250 g", "1 kg"]),
      product("dr-cocoa", "Cocoa blend", "A pantry blend for warm drinks and baking.", "Pantry", 1200, 3, { Format: "Powder", Roast: "N/A" }, "Pack", ["200 g", "500 g"]),
      product("dr-pour", "Pour set", "A compact preparation set.", "Brew gear", 3400, 1, { Format: "Equipment", Roast: "N/A" }),
    ]),
  },
  {
    ...shared,
    id: "northline-supply",
    name: "Northline Supply",
    category: "Outdoor equipment",
    variant: "technical",
    description: "Practical equipment browsing with comparison and specifications before editorial imagery.",
    storeTypes: "Outdoor · Equipment · Technical goods",
    visualDirection: "Dense category navigation, tabular specifications, landscape crops, and signal accents.",
    photography: "Outdoor context and unbranded equipment detail; no unsupported durability or safety claims.",
    assetPath: "/storefront-v3-assets/northline-supply",
    assetCount: 3,
    displayFace: "Monz Archivo",
    bodyFace: "Monz Archivo",
    settings: settings(colors("#EEF1EC", "#263B34", "#52605B", "#C45C32", "#D9DFD7"), '"Monz Archivo", Arial, sans-serif', '"Monz Archivo", Arial, sans-serif', 1400, 64, 4),
    products: ["Trail pack", "Ridge boot", "Camp kit", "Field shelter"],
    productNoun: "kit",
    categoryLabels: ["Shelter", "Carry", "Camp"],
    headline: "Choose by use. Compare the facts.",
    intro: "An equipment catalog that keeps categories and measurable specifications visible.",
    homeOrder: ["categoryHero", "categories", "compare", "products", "field", "specs", "support"],
    catalog: catalog("northline-supply", [
      product("ns-shelter", "Trail pack", "A technical day pack with structured storage.", "Carry", 24800, 1, { Capacity: "24 L", Use: "Trail" }, "Color", ["Fog", "Pine"]),
      product("ns-carry", "Ridge boot", "A supportive hiking boot with a practical profile.", "Trail", 14600, 2, { Capacity: "Mid cut", Use: "Trail" }, "Size", ["40", "42", "44"]),
      product("ns-light", "Camp kit", "A compact equipment set for camp organisation.", "Camp", 7200, 3, { Capacity: "Compact", Use: "Camp" }),
      product("ns-layer", "Field shelter", "A lightweight shelter for overnight setups.", "Shelter", 13200, 4, { Capacity: "2 person", Use: "Camp" }, "Color", ["Sand", "Pine"]),
    ]),
  },
  {
    ...shared,
    id: "arc-alloy",
    name: "Arc & Alloy",
    category: "Jewelry",
    variant: "intimate",
    description: "An intimate material-led gallery with precise size and care information.",
    storeTypes: "Jewelry · Accessories · Gifts",
    visualDirection: "Macro crops, narrow text measures, light/dark surface contrast, and deliberate negative space.",
    photography: "Consistent macro, worn-scale, and detail views only when they depict the same item.",
    assetPath: "/storefront-v3-assets/arc-alloy",
    assetCount: 4,
    displayFace: "Monz Prata",
    bodyFace: "Monz Albert",
    settings: settings(colors("#F5F3EF", "#191919", "#696764", "#A88755", "#D8CEC0"), '"Monz Prata", Georgia, serif', '"Monz Albert", Arial, sans-serif', 1240, 104, 0, "compact", "compact"),
    products: ["Arc ring", "Line ring", "Quiet pendant", "Small hoop"],
    productNoun: "piece",
    categoryLabels: ["Rings", "Necklaces", "Small pieces"],
    headline: "Small forms, held closely.",
    intro: "Fictional pieces shown with quiet focus, visible scale, and editable material information.",
    homeOrder: ["quietHero", "collections", "macro", "products", "materials", "gift", "journal"],
    catalog: catalog("arc-alloy", [
      product("aa-arc", "Arc ring", "A sculptural ring with a soft, rounded profile.", "Rings", 12400, 1, { Material: "Metal", Type: "Ring" }, "Size", ["50", "52", "54", "56"]),
      product("aa-line", "Line ring", "A narrow ring with a polished finish.", "Rings", 9800, 2, { Material: "Metal", Type: "Ring" }, "Size", ["50", "52", "54"]),
      product("aa-pendant", "Quiet pendant", "A delicate pendant on an adjustable chain.", "Necklaces", 14200, 3, { Material: "Metal", Type: "Pendant" }, "Length", ["42 cm", "48 cm"]),
      product("aa-hoop", "Small hoop", "A compact pair of everyday hoops.", "Small pieces", 7600, 4, { Material: "Metal", Type: "Earring" }),
    ]),
  },
  {
    ...shared,
    id: "motion-practice",
    name: "Motion Practice",
    category: "Fitness",
    variant: "active",
    description: "Direct, energetic equipment shopping without medical or outcome promises.",
    storeTypes: "Fitness · Training · Equipment",
    visualDirection: "High-contrast stacked geometry, direct categories, rectangular cards, and clear numeric specifications.",
    photography: "Active-use context and useful unbranded equipment detail without promised results.",
    assetPath: "/storefront-v3-assets/motion-practice",
    assetCount: 4,
    displayFace: "Monz Barlow Condensed",
    bodyFace: "Monz Barlow",
    settings: settings(colors("#F4F4EF", "#172535", "#53606B", "#355DE8", "#C7E35B"), '"Monz Barlow Condensed", Arial, sans-serif', '"Monz Barlow", Arial, sans-serif', 1360, 64, 2),
    products: ["Studio bell", "Move pair", "Training bar", "Ground mat"],
    productNoun: "tool",
    categoryLabels: ["Strength", "Mobility", "Training space"],
    headline: "Equipment that gets to the point.",
    intro: "A training range organised by use, size, and included pieces.",
    homeOrder: ["actionHero", "categories", "products", "compare", "guide", "faq", "support"],
    catalog: catalog("motion-practice", [
      product("mp-bell", "Studio bell", "A cast weight with a stable handle.", "Strength", 4800, 1, { Use: "Strength", Material: "Metal" }, "Weight", ["4 kg", "8 kg", "12 kg"]),
      product("mp-pair", "Move pair", "A compact coated dumbbell pair.", "Strength", 3600, 2, { Use: "Strength", Material: "Coated" }, "Weight", ["2 kg", "4 kg"]),
      product("mp-bar", "Training bar", "A compact bar for a small training space.", "Training space", 8800, 3, { Use: "Strength", Material: "Metal" }),
      product("mp-mat", "Ground mat", "A cushioned exercise mat.", "Mobility", 4200, 4, { Use: "Mobility", Material: "Foam" }, "Length", ["180 cm", "200 cm"]),
    ]),
  },
  {
    ...shared,
    id: "made-nearby",
    name: "Made Nearby",
    category: "Makers & gifts",
    variant: "tactile",
    description: "Gift-led, tactile browsing with optional merchant-authored maker stories.",
    storeTypes: "Gifts · Ceramics · Independent goods",
    visualDirection: "Campaign mosaics, varied image proportions, warm paper surfaces, and a human editorial rhythm.",
    photography: "Tactile objects and consistent backgrounds; maker identity and location remain merchant-supplied.",
    assetPath: "/storefront-v3-assets/made-nearby",
    assetCount: 3,
    displayFace: "Monz Lora",
    bodyFace: "Monz Source Sans",
    settings: settings(colors("#F5EFE4", "#302B27", "#675D55", "#BD523C", "#D8DFC9"), '"Monz Lora", Georgia, serif', '"Monz Source Sans", Arial, sans-serif', 1280, 80, 18, "compact", "columns"),
    products: ["Small cup", "Table vessel", "Wrapped set", "Shelf form"],
    productNoun: "gift",
    categoryLabels: ["For the table", "Small gifts", "For the home"],
    headline: "Good things to give and keep.",
    intro: "A gift collection with merchant-controlled origin and maker stories.",
    homeOrder: ["mosaicHero", "occasions", "products", "maker", "gifting", "story", "journal"],
    catalog: catalog("made-nearby", [
      product("mn-cup", "Small cup", "A tactile ceramic cup for the table.", "For the table", 2800, 1, { Material: "Ceramic", Gift: "Small" }, "Color", ["Paper", "Moss"]),
      product("mn-vessel", "Table vessel", "A hand-finished vessel for flowers or small objects.", "For the home", 5200, 2, { Material: "Ceramic", Gift: "Home" }, "Color", ["Ink", "Clay"]),
      product("mn-set", "Studio set", "A small grouping of practical studio pieces.", "Small gifts", 4400, 3, { Material: "Mixed", Gift: "Set" }),
      product("mn-form", "Shelf form", "A compact ceramic object for a shelf or table.", "For the home", 3800, 4, { Material: "Ceramic", Gift: "Home" }),
    ]),
  },
];

export function isStorefrontTheme(theme: Theme): theme is StorefrontTheme {
  return (theme as Partial<StorefrontTheme>).generation === "storefront-v3";
}

export function allThemePageCount(theme: Theme) {
  return isStorefrontTheme(theme) ? storefrontPageTypes.length : pageTypes.length;
}

const image = (t: StorefrontTheme, index: number, className: string, alt: string, eager = false) =>
  `<img class="${className}" src="${t.assetPath}/image-${(index % t.assetCount) + 1}.jpg" alt="${esc(alt)}" width="1200" height="900" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;

function fontCss(t: StorefrontTheme) {
  const files: Record<string, [string, string]> = {
    "form-field": ["bodoni-moda.woff2", "instrument-sans.woff2"],
    "still-form": ["newsreader.woff2", "manrope.woff2"],
    "room-object": ["cormorant-garamond.woff2", "work-sans.woff2"],
    "daily-ritual": ["fraunces.woff2", "dm-sans.woff2"],
    "northline-supply": ["archivo.woff2", "archivo.woff2"],
    "arc-alloy": ["prata.woff2", "albert-sans.woff2"],
    "motion-practice": ["barlow-condensed.woff2", "barlow.woff2"],
    "made-nearby": ["lora.woff2", "source-sans-3.woff2"],
  };
  const [display, body] = files[t.id];
  return `@font-face{font-family:${JSON.stringify(t.displayFace)};src:url('/storefront-fonts/${display}') format('woff2');font-display:swap}@font-face{font-family:${JSON.stringify(t.bodyFace)};src:url('/storefront-fonts/${body}') format('woff2');font-display:swap}`;
}

function _storefrontCss(t: StorefrontTheme, instance: string) {
  const r = `.mt-${instance}`;
  const tokenCss = Object.entries(t.settings.colors).map(([key, value]) => `--${key}:${value}`).join(";");
  const variantCss: Record<ThemeVariant, string> = {
    editorial: `${r} .sf-hero{grid-template-columns:.72fr 1.28fr}${r} .sf-hero-media{order:2;aspect-ratio:4/5}${r} .sf-card-media{aspect-ratio:3/4}${r} .sf-products article:nth-child(even){margin-top:52px}${r} .sf-look{grid-template-columns:1.35fr .65fr}`,
    precise: `${r} .sf-hero{grid-template-columns:1fr;text-align:center;max-width:980px;margin:auto}${r} .sf-hero-media{aspect-ratio:2.4/1}${r} .sf-card{padding:18px;background:var(--surfaceRaised);border:1px solid var(--borderSubtle);border-radius:var(--radius)}${r} .sf-card-media{aspect-ratio:1}${r} .sf-routine{counter-reset:step}${r} .sf-routine article:before{counter-increment:step;content:'0' counter(step);font-size:12px;letter-spacing:.12em}`, 
    architectural: `${r} .sf-wrap{width:min(calc(100% - 72px),${t.settings.width}px)}${r} .sf-hero{grid-template-columns:1fr}${r} .sf-hero-media{aspect-ratio:2.25/1;order:-1}${r} .sf-card-media{aspect-ratio:4/3}${r} .sf-products{grid-template-columns:repeat(3,1fr)}${r} .sf-band{background:var(--textPrimary);color:var(--pageBg)}`,
    bold: `${r} h1,${r} h2{text-transform:uppercase;font-weight:800}${r} .sf-hero{grid-template-columns:1fr 1fr}${r} .sf-hero-copy{padding:clamp(32px,6vw,88px);background:var(--brandSecondary)}${r} .sf-card{padding:16px;background:var(--surfaceRaised);border-radius:var(--radius)}${r} .sf-card-media{aspect-ratio:4/3}${r} .sf-kicker{font-weight:800;color:var(--brandPrimary)}`,
    technical: `${r} .sf-header{background:var(--textPrimary);color:var(--pageBg)}${r} .sf-hero{grid-template-columns:1.15fr .85fr}${r} .sf-hero-copy{order:2}${r} h1,${r} h2{text-transform:uppercase;font-weight:750}${r} .sf-card-media{aspect-ratio:5/4}${r} .sf-card{border-top:2px solid currentColor;padding-top:12px}${r} .sf-specs dd{font-variant-numeric:tabular-nums}`, 
    intimate: `${r} .sf-hero{grid-template-columns:1.3fr .7fr;align-items:end}${r} .sf-hero-media{aspect-ratio:1.2/1}${r} .sf-hero-copy{max-width:440px;padding-bottom:6vw}${r} .sf-products{grid-template-columns:repeat(3,1fr);gap:64px 32px}${r} .sf-card-media{aspect-ratio:1}${r} .sf-band{background:var(--textPrimary);color:var(--pageBg)}`, 
    active: `${r} .sf-hero{grid-template-columns:.9fr 1.1fr;background:var(--textPrimary);color:var(--pageBg);padding:32px}${r} h1,${r} h2{text-transform:uppercase;font-weight:800;line-height:.92}${r} .sf-card-media{aspect-ratio:4/3}${r} .sf-card{border:2px solid currentColor;padding:12px}${r} .sf-btn{background:var(--brandPrimary);border-color:var(--brandPrimary);color:#fff}${r} .sf-band{background:var(--brandSecondary);color:var(--textPrimary)}`,
    tactile: `${r} .sf-hero{grid-template-columns:.8fr 1.2fr}${r} .sf-hero-media{aspect-ratio:4/5;border-radius:45% 45% var(--radius) var(--radius)}${r} .sf-products article:nth-child(3n+2){transform:translateY(36px)}${r} .sf-card-media{aspect-ratio:4/5;border-radius:var(--radius)}${r} .sf-mosaic img:nth-child(2){margin-top:56px}`,
  };
  return `${fontCss(t)}
${r}{${tokenCss};--display:${t.settings.displayFont};--body:${t.settings.bodyFont};--space:${t.settings.density}px;--radius:${t.settings.radius}px;min-height:100vh;background:var(--pageBg);color:var(--textPrimary);font:16px/1.58 var(--body);display:flex;flex-direction:column}
${r} *{box-sizing:border-box;min-width:0}${r}>main{flex:1}${r} img{display:block;width:100%;height:100%;object-fit:cover}${r} h1,${r} h2,${r} h3{font-family:var(--display);line-height:1.03;letter-spacing:-.035em;margin:0 0 20px;overflow-wrap:anywhere}${r} h1{font-size:clamp(46px,7vw,104px)}${r} h2{font-size:clamp(32px,4.2vw,62px)}${r} h3{font-size:20px}${r} p{max-width:67ch;margin:0 0 22px}${r} a{color:inherit;text-underline-offset:5px}${r} a:focus-visible,${r} button:focus-visible,${r} input:focus-visible,${r} select:focus-visible,${r} summary:focus-visible{outline:3px solid var(--focusRing);outline-offset:4px}${r} button,${r} input,${r} select{font:inherit}${r} section{padding:var(--space) 0}${r} .sf-wrap{width:min(calc(100% - 48px),${t.settings.width}px);margin-inline:auto}${r} .sf-kicker{font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--textSecondary);margin-bottom:18px}${r} .sf-muted{color:var(--textSecondary)}${r} .sf-preview{padding:9px 20px;text-align:center;background:var(--textPrimary);color:var(--pageBg);font-size:13px}${r} .sf-header{padding:20px 0;border-bottom:1px solid var(--borderSubtle)}${r} .sf-header-row{display:flex;align-items:center;justify-content:space-between;gap:24px}${r} .sf-wordmark{font:600 28px/1 var(--display);text-decoration:none}${r} .sf-nav{display:flex;gap:28px;align-items:center;flex-wrap:wrap}${r} .sf-nav a{text-decoration:none;min-height:44px;display:inline-flex;align-items:center}${r} .sf-menu{display:none}${r} .sf-hero{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5vw,80px);align-items:center}${r} .sf-hero-media{aspect-ratio:4/5;background:var(--brandSecondary);overflow:hidden;border-radius:var(--radius)}${r} .sf-actions{display:flex;gap:12px;align-items:center;flex-wrap:wrap}${r} .sf-btn{display:inline-flex;min-height:48px;padding:12px 22px;align-items:center;justify-content:center;background:var(--actionPrimary);color:var(--actionPrimaryText);border:1px solid var(--actionPrimary);border-radius:var(--radius);text-decoration:none;font-weight:700;cursor:pointer}${r} .sf-btn-secondary{background:transparent;color:inherit}${r} .sf-heading{display:flex;justify-content:space-between;align-items:end;gap:24px;margin-bottom:32px}${r} .sf-heading h2{margin:0}${r} .sf-products{display:grid;grid-template-columns:repeat(4,1fr);gap:28px 18px}${r} .sf-card-media{aspect-ratio:1;background:var(--brandSecondary);overflow:hidden;margin-bottom:14px}${r} .sf-card h3{font:650 18px/1.3 var(--body);letter-spacing:0;margin:0 0 5px}${r} .sf-card p{font-size:14px;margin:0;color:var(--textSecondary)}${r} .sf-card a{text-decoration:none}${r} .sf-categories{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}${r} .sf-category{padding:28px;min-height:180px;background:var(--brandSecondary);text-decoration:none;display:flex;flex-direction:column;justify-content:space-between;border-radius:var(--radius)}${r} .sf-split{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,6vw,96px);align-items:center}${r} .sf-split-media{aspect-ratio:4/3;overflow:hidden;border-radius:var(--radius)}${r} .sf-mosaic{display:grid;grid-template-columns:1.2fr .8fr;gap:16px}${r} .sf-mosaic img{aspect-ratio:4/5}${r} .sf-band{background:var(--brandSecondary)}${r} .sf-reading{max-width:760px;margin:auto}${r} .sf-reading h2{font-size:34px;margin-top:42px}${r} .sf-specs{margin:24px 0}${r} .sf-specs div{display:grid;grid-template-columns:180px 1fr;gap:20px;padding:13px 0;border-bottom:1px solid var(--borderSubtle)}${r} .sf-specs dt{font-weight:700}${r} .sf-specs dd{margin:0}${r} .sf-product{display:grid;grid-template-columns:1.2fr .8fr;gap:clamp(32px,6vw,90px);align-items:start}${r} .sf-gallery{display:grid;grid-template-columns:1.3fr .7fr;gap:12px}${r} .sf-gallery img{aspect-ratio:1;object-fit:cover}${r} .sf-gallery img:first-child{grid-row:span 2}${r} .sf-price{font-size:24px;font-weight:700}${r} .sf-field{display:grid;gap:7px;margin:18px 0}${r} .sf-field select,${r} .sf-field input{min-height:48px;border:1px solid var(--borderStrong);border-radius:var(--radius);padding:10px;background:var(--surface);color:inherit}${r} .sf-search{display:grid;grid-template-columns:2fr repeat(3,1fr) auto;gap:10px;margin:32px 0}${r} .sf-search input,${r} .sf-search select{min-height:48px;padding:10px;border:1px solid var(--borderStrong);background:var(--surface);color:inherit}${r} .sf-cart-line{display:grid;grid-template-columns:1fr auto;gap:16px;padding:20px 0;border-bottom:1px solid var(--borderSubtle)}${r} details{border-bottom:1px solid var(--borderSubtle);padding:10px 0}${r} summary{min-height:44px;padding:10px 0;cursor:pointer;font-weight:700}${r} .sf-footer{padding:72px 0 28px;background:var(--textPrimary);color:var(--pageBg)}${r} .sf-footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr;gap:40px}${r} .sf-footer nav{display:flex;flex-direction:column;gap:8px}${r} .sf-footer a{min-height:38px;display:inline-flex;align-items:center}${r} .sf-skip{position:absolute;left:20px;top:-100px;background:var(--actionPrimary);color:var(--actionPrimaryText);padding:12px;z-index:10}${r} .sf-skip:focus{top:10px}${variantCss[t.variant]}
@media(max-width:1023px){${r} .sf-products{grid-template-columns:repeat(2,1fr)}${r} .sf-search{grid-template-columns:1fr 1fr}${r} .sf-search>*:first-child{grid-column:1/-1}}
@media(max-width:767px){${r}{--space:${Math.round(t.settings.density * 0.62)}px}${r} .sf-wrap{width:calc(100% - 32px)}${r} h1{font-size:clamp(42px,13vw,64px)}${r} h2{font-size:clamp(30px,10vw,46px)}${r} .sf-nav-desktop{display:none}${r} .sf-menu{display:block}${r} .sf-menu nav{display:grid;gap:4px;padding:16px 0}${r} .sf-hero,${r} .sf-split,${r} .sf-product{grid-template-columns:1fr!important;gap:28px;padding:0!important}${r} .sf-hero-media{order:-1!important;aspect-ratio:4/3!important}${r} .sf-products{grid-template-columns:repeat(2,1fr)!important;gap:24px 12px}${r} .sf-products article{margin:0!important;transform:none!important}${r} .sf-card{padding:0!important;border-width:0 0 1px!important}${r} .sf-card-media{aspect-ratio:4/5!important}${r} .sf-categories{grid-template-columns:1fr}${r} .sf-category{min-height:112px}${r} .sf-heading{align-items:start;flex-direction:column}${r} .sf-gallery{display:flex;overflow-x:auto;scroll-snap-type:x mandatory}${r} .sf-gallery img{flex:0 0 86%;aspect-ratio:1;scroll-snap-align:start}${r} .sf-search{grid-template-columns:1fr}${r} .sf-search>*:first-child{grid-column:auto}${r} .sf-specs div{grid-template-columns:1fr;gap:3px}${r} .sf-footer-grid{grid-template-columns:1fr 1fr}${r} .sf-footer-grid>div:first-child{grid-column:1/-1}${r} .sf-mosaic{grid-template-columns:1fr 1fr}${r} .sf-mosaic img:nth-child(2){margin:28px 0 0}${r} .sf-actions>*{width:100%}}
@media(max-width:360px){${r} .sf-products{grid-template-columns:1fr!important}${r} .sf-footer-grid{grid-template-columns:1fr}${r} .sf-footer-grid>div:first-child{grid-column:auto}}
@media(prefers-reduced-motion:reduce){${r} *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}`;
}

function productCards(t: StorefrontTheme, ids: Record<StorefrontPageType, string>, sample: boolean) {
  return t.catalog.products.map((item, index) => {
    const amount = Math.min(...item.variants.map((entry) => entry.priceMinor));
    return `<article class="sf-card" data-product-card="${item.id}"><a href="#page:${ids.product}">${image(t, index, "sf-card-media", `${item.name}, fictional preview image`)}<h3>${sample ? esc(item.name) : `Your ${t.productNoun} ${index + 1}`}</h3></a><p>${sample ? `From €${(amount / 100).toFixed(2)} · fictional preview` : "Connect product data before publishing"}</p></article>`;
  }).join("");
}

function homeSection(key: string, t: StorefrontTheme, ids: Record<StorefrontPageType, string>, sample: boolean, index: number) {
  const link = (type: StorefrontPageType) => `#page:${ids[type]}`;
  const section = (className: string, html: string) => `<section class="${className}" data-section-key="${key}" data-section-id="${ids.home}-${key}-${index}" data-schema-version="2" data-theme-variant="${t.variant}">${html}</section>`;
  const copy = sample ? t.intro : "Add accurate merchant copy for this section before publishing.";
  if (["hero", "panorama", "categoryHero", "quietHero", "actionHero", "mosaicHero"].includes(key))
    return section("sf-home-hero", `<div class="sf-wrap sf-hero"><div class="sf-hero-copy"><p class="sf-kicker">${sample ? esc(t.category) : "Your collection"}</p><h1>${sample ? esc(t.headline) : "Introduce your store."}</h1><p>${esc(copy)}</p><div class="sf-actions"><a class="sf-btn" href="${link("collection")}">Shop the collection</a><a href="${link("about")}">Read the story</a></div></div><div class="sf-hero-media">${image(t, 0, "", `${t.name} ${t.category.toLowerCase()} editorial`, true)}</div></div>`);
  if (["categories", "rooms", "routine", "collections", "occasions"].includes(key))
    return section("sf-home-categories", `<div class="sf-wrap"><div class="sf-heading"><h2>${key === "routine" ? "Build the routine" : key === "rooms" ? "Browse by room" : key === "occasions" ? "Find the right gift" : "Start with a category"}</h2><a href="${link("collection")}">View all</a></div><div class="sf-categories">${t.categoryLabels.map((label, i) => `<a class="sf-category" href="${link("collection")}"><span>0${i + 1}</span><h3>${esc(label)}</h3><span>Explore →</span></a>`).join("")}</div></div>`);
  if (key === "products")
    return section("sf-home-products", `<div class="sf-wrap"><div class="sf-heading"><h2>${t.variant === "technical" ? "Compare the range" : "In the collection"}</h2><a href="${link("collection")}">All products</a></div><div class="sf-products" data-product-list>${productCards(t, ids, sample)}</div></div>`);
  if (["look", "scene", "macro", "maker"].includes(key))
    return section("sf-home-editorial", `<div class="sf-wrap sf-split"><div class="sf-split-media">${image(t, 1, "", `${t.name} editorial detail`)}</div><div><p class="sf-kicker">${key === "maker" ? "Merchant story slot" : "A closer look"}</p><h2>${key === "maker" ? "Tell the maker story only when it is yours." : "Context changes what we notice."}</h2><p>${sample ? "This fictional preview shows how merchant-authored context and useful product detail can sit together without making unsupported claims." : copy}</p><a href="${link("about")}">Continue reading →</a></div></div>`);
  if (["fit", "ingredients", "materials", "specs", "compare"].includes(key))
    return section("sf-band", `<div class="sf-wrap sf-split"><div><p class="sf-kicker">Useful detail</p><h2>${key === "fit" ? "Fit before guesswork." : key === "ingredients" ? "What it is. How it is used." : key === "compare" ? "Compare consistent facts." : "Materials, dimensions, and care."}</h2><p>${copy}</p></div><dl class="sf-specs"><div><dt>Primary detail</dt><dd>${sample ? "Fictional preview value" : "Add verified information"}</dd></div><div><dt>Secondary detail</dt><dd>${sample ? "Editable field" : "Add verified information"}</dd></div><div><dt>Care / use</dt><dd>${sample ? "Merchant-controlled content" : "Add reviewed guidance"}</dd></div></dl></div>`);
  if (["steps", "brew", "guide", "gifting", "field"].includes(key))
    return section("sf-home-guide", `<div class="sf-wrap"><div class="sf-heading"><h2>${key === "brew" ? "Prepare it your way" : key === "gifting" ? "Make gifting clear" : "A practical guide"}</h2></div><div class="sf-categories sf-routine">${["Choose", "Prepare", "Use"].map((label, i) => `<article class="sf-category"><span>Step ${i + 1}</span><h3>${label}</h3><p>${sample ? "Fictional preview instruction; replace with accurate merchant guidance." : "Add accurate guidance."}</p></article>`).join("")}</div></div>`);
  if (["story", "journal", "recipes", "gift"].includes(key))
    return section("sf-home-story", `<div class="sf-wrap sf-split"><div><p class="sf-kicker">${key === "journal" || key === "recipes" ? "Journal" : "Editorial"}</p><h2>${key === "gift" ? "A quieter way to give." : "Share what helps someone choose."}</h2><p>${copy}</p><a href="${link(key === "journal" || key === "recipes" ? "content" : "about")}">Read more →</a></div><div class="sf-mosaic">${image(t, 2, "", `${t.name} detail one`)}${image(t, 3, "", `${t.name} detail two`)}</div></div>`);
  return section("sf-home-support", `<div class="sf-wrap sf-heading"><div><p class="sf-kicker">Information</p><h2>Useful answers, without the fine-print maze.</h2></div><div class="sf-actions"><a href="${link("shipping")}">Shipping</a><a href="${link("returns")}">Returns</a><a href="${link("contact")}">Contact</a></div></div>`);
}

function _pageBody(type: StorefrontPageType, t: StorefrontTheme, ids: Record<StorefrontPageType, string>, sample: boolean) {
  const link = (kind: StorefrontPageType) => `#page:${ids[kind]}`;
  const cards = productCards(t, ids, sample);
  const reading = (title: string, kicker: string, body: string) => `<section data-section-key="content" data-schema-version="2"><div class="sf-wrap sf-reading"><p class="sf-kicker">${kicker}</p><h1>${title}</h1>${body}</div></section>`;
  if (type === "home") return t.homeOrder.map((key, index) => homeSection(key, t, ids, sample, index)).join("");
  if (type === "collection" || type === "search") return `<section data-section-key="collection" data-schema-version="2"><div class="sf-wrap"><p class="sf-kicker">${type === "search" ? "Search" : esc(t.category)}</p><h1>${type === "search" ? "Find a product" : esc(t.categoryLabels[0])}</h1><p>${sample ? "Interactive fictional products for evaluating this theme. No live inventory or checkout." : "Connect a real catalog before publishing product controls."}</p><form class="sf-search" data-store-search><input name="q" aria-label="Search products" placeholder="Search the collection"><select name="collection" aria-label="Collection"><option value="">All collections</option>${t.categoryLabels.map((x) => `<option>${esc(x)}</option>`).join("")}</select><select data-filter="${esc(Object.keys(t.catalog.products[0].attributes)[0])}" aria-label="Product detail"><option value="">All details</option>${[...new Set(t.catalog.products.map((p) => Object.values(p.attributes)[0]))].map((x) => `<option>${esc(x)}</option>`).join("")}</select><select name="sort" aria-label="Sort products"><option value="featured">Featured</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="name">Name</option></select><button class="sf-btn sf-btn-secondary" type="button" data-clear-filters>Reset</button></form><p data-result-count aria-live="polite"></p><div class="sf-products" data-product-list>${cards}</div><div data-results-empty hidden><h2>No matching products</h2><p>Clear the filters and try again.</p></div></div></section>`;
  if (type === "product") {
    const item = t.catalog.products[0];
    const optionKeys = [...new Set(item.variants.flatMap((entry) => Object.keys(entry.options)))];
    return `<section data-section-key="product-gallery" data-schema-version="2"><div class="sf-wrap"><nav aria-label="Breadcrumb"><a href="${link("home")}">Home</a> / <a href="${link("collection")}">${esc(t.categoryLabels[0])}</a></nav><div class="sf-product" data-product-id="${item.id}"><div class="sf-gallery">${Array.from({ length: Math.min(3, t.assetCount) }, (_, i) => image(t, i, "", `${item.name}, fictional preview view ${i + 1}`, i === 0)).join("")}</div><div><p class="sf-kicker">${esc(t.category)}</p><h1>${sample ? esc(item.name) : `Your ${t.productNoun}`}</h1><p class="sf-price" data-product-price>${sample ? "Choose an option" : "Connect a price"}</p><p>${sample ? esc(item.description) : "Add an accurate product description."}</p>${optionKeys.map((key) => `<label class="sf-field">${esc(key)}<select data-option="${esc(key)}"><option value="">Choose ${esc(key.toLowerCase())}</option>${[...new Set(item.variants.map((entry) => entry.options[key]))].map((value) => `<option>${esc(value)}</option>`).join("")}</select></label>`).join("")}<label class="sf-field">Quantity<input aria-label="Quantity" type="number" min="1" max="99" value="1" data-product-quantity></label><button class="sf-btn" type="button" data-cart-add disabled>Add to preview cart</button><p class="sf-muted">Fictional preview product. No real checkout, inventory, or order.</p><div class="sf-actions"><a href="${link("shipping")}">Shipping information</a><a href="${link("returns")}">Returns information</a></div></div></div></div></section><section class="sf-band" data-section-key="specifications" data-schema-version="2"><div class="sf-wrap sf-split"><div><p class="sf-kicker">Product information</p><h2>${t.variant === "editorial" ? "Fit, material, care." : t.variant === "technical" ? "Specifications at a glance." : "The useful details."}</h2></div><dl class="sf-specs">${Object.entries(item.attributes).map(([key, value]) => `<div><dt>${esc(key)}</dt><dd>${sample ? esc(value) : "Add verified value"}</dd></div>`).join("")}<div><dt>Care / use</dt><dd>${sample ? "Fictional editable guidance" : "Add reviewed guidance"}</dd></div></dl></div></section>${homeSection("support", t, ids, sample, 2)}`;
  }
  if (type === "cart") return reading("Preview cart", "Fictional commerce", `<p data-cart-empty>Your preview cart is empty.</p><div data-cart-filled hidden><div data-cart-lines></div><div class="sf-cart-line"><strong>Subtotal</strong><strong data-cart-subtotal>€0.00</strong></div><button class="sf-btn" type="button" data-checkout disabled>Checkout unavailable</button></div><p>No payment, order, shipping, tax, or inventory service is connected.</p><a href="${link("collection")}">Continue browsing</a>`);
  if (type === "content") return reading("Notes from the studio", "Journal", `<p>${sample ? "Demo editorial content, clearly separated from merchant facts." : "Add original editorial content."}</p><div class="sf-mosaic">${image(t, 1, "", `${t.name} journal image`)}${image(t, 2, "", `${t.name} journal detail`)}</div><h2>Start with what helps</h2><p>Use clear headings, factual details, and a useful next destination.</p><a href="${link("collection")}">Explore the collection</a>`);
  if (type === "about") return reading("The story belongs to the merchant.", "About", `<p>${sample ? "This preview demonstrates the narrative structure without inventing a founder, maker, location, or origin." : "Replace this prompt with your real business story."}</p><h2>Approach</h2><p>Add your real process, people, and materials. Remove anything you cannot substantiate.</p>${image(t, 2, "sf-split-media", `${t.name} editorial context`)}`);
  if (type === "contact") return reading("Let’s talk.", "Contact", `<p>Add a real support email, response hours, and business details before publishing.</p><p class="sf-muted">No contact destination is configured. This page does not collect or send messages.</p><div class="sf-actions"><a href="${link("faq")}">Read help</a><a href="${link("shipping")}">Shipping</a><a href="${link("returns")}">Returns</a></div>`);
  if (type === "faq") return reading("How can we help?", "Help", `${["How do I choose the right option?", "Where can I find shipping details?", "How do returns work?"].map((q, i) => `<details><summary>${q}</summary><p>${i === 0 ? "Use the supplied product information and contact the merchant when details are missing." : `Review the merchant-authored <a href="${link(i === 1 ? "shipping" : "returns")}">${i === 1 ? "shipping" : "returns"} page</a>.`}</p></details>`).join("")}`);
  if (type === "shipping" || type === "returns") return reading(`${type === "shipping" ? "Shipping" : "Returns"} information`, "Merchant policy · review required", `<p>This layout is not legal advice and creates no promise. Replace every prompt with reviewed merchant terms.</p>${["Scope", "Costs and timing", "Process", "Support"].map((heading) => `<h2>${heading}</h2><p>Add accurate ${type} information for this business.</p>`).join("")}<a href="${link("contact")}">Contact the store</a>`);
  if (type === "not-found") return reading("That page is not here.", "404", `<p>Use search, return home, or continue into the collection.</p><div class="sf-actions"><a class="sf-btn" href="${link("home")}">Back to home</a><a href="${link("search")}">Search</a></div>`);
  return `<section data-section-key="campaign" data-schema-version="2"><div class="sf-wrap sf-hero"><div class="sf-hero-copy"><p class="sf-kicker">Campaign / landing</p><h1>${sample ? `${esc(t.name)} in focus.` : "Name your campaign."}</h1><p>${sample ? "A bounded fictional campaign layout without fake scarcity, countdowns, reviews, or social proof." : "Add accurate campaign content."}</p><div class="sf-actions"><a class="sf-btn" href="${link("collection")}">Explore products</a><a href="${link("about")}">Read the story</a></div></div><div class="sf-mosaic">${image(t, 0, "", `${t.name} campaign image`, true)}${image(t, 2, "", `${t.name} campaign detail`)}</div></div></section>${homeSection("products", t, ids, sample, 1)}${homeSection("story", t, ids, sample, 2)}`;
}

export function createStorefrontThemePages(t: StorefrontTheme, instance: string, sample = false) {
  void _storefrontCss;
  void _pageBody;
  return createDesignedThemePages(t, instance, sample);
}

export function createPagesForTheme(theme: Theme, instance: string, sample = false) {
  return isStorefrontTheme(theme)
    ? createStorefrontThemePages(theme, instance, sample)
    : createThemePages(theme, instance, sample);
}
