import { componentCatalog, sectionCatalog, type Pattern } from "../sectionCatalog";
import { storefrontThemes } from "./storefrontThemes";

type ThemeTreatment = {
  grid: string;
  media: string;
  type: string;
  surface: string;
  mobile: string;
};

const treatments: Record<string, ThemeTreatment> = {
  "form-field": {
    grid: "asymmetric 5/7 editorial grid with occasional 52px card offsets",
    media: "tall 3:4 fashion crops and tactile material details",
    type: "Bodoni Moda display headlines with compact Instrument Sans utility copy",
    surface: "unframed chalk surfaces, square corners, and aubergine campaign fields",
    mobile: "single-image narrative first; options and category paths move ahead of long copy",
  },
  "still-form": {
    grid: "centered modular grid with aligned square product stages",
    media: "high-key square studio crops and precise texture details",
    type: "restrained Newsreader headings with Manrope labels and body copy",
    surface: "fine mineral rules, warm-white panels, and 14px controlled rounding",
    mobile: "orderly single-column routine with full-height filter and disclosure sheets",
  },
  "room-object": {
    grid: "broad architectural grid with panoramic 9:4 bands and three-column object studies",
    media: "room-scale context followed by isolated object and material crops",
    type: "large Cormorant Garamond display type with quiet Work Sans specifications",
    surface: "plaster and ink bands, square corners, and very few decorative rules",
    mobile: "full-width room scene followed by readable stacked dimension rows",
  },
  "daily-ritual": {
    grid: "brisk two-column color blocks alternating with compact four-up pack grids",
    media: "warm 4:3 serving and preparation crops",
    type: "bold Fraunces display blocks with practical DM Sans information",
    surface: "cream cards, butter fields, brick accents, and 18px friendly rounding",
    mobile: "category and format choices appear in the first screen; labels never compress",
  },
  "northline-supply": {
    grid: "dense category-first 7/5 grid with comparison and specification rows",
    media: "5:4 outdoor context with unbranded equipment detail",
    type: "uppercase Archivo hierarchy with tabular numeric specifications",
    surface: "fog panels, pine navigation, signal-orange actions, and 4px corners",
    mobile: "filters become a sheet and specifications become one-label-per-row",
  },
  "arc-alloy": {
    grid: "intimate 8/4 compositions with three-up products and deliberate negative space",
    media: "square macro crops with coherent item details",
    type: "Prata display headings with exact Albert Sans labels",
    surface: "porcelain and near-black bands with no faux-metal gradients",
    mobile: "image-led gallery followed immediately by labelled size controls",
  },
  "motion-practice": {
    grid: "high-contrast 5/7 action grid with strong rectangular equipment cards",
    media: "4:3 active-use context and useful equipment closeups",
    type: "compressed Barlow Condensed display type with legible Barlow controls",
    surface: "navy fields, electric-blue actions, acid-lime information bands, and 2px corners",
    mobile: "decorative geometry drops away; categories, options, and specifications stack directly",
  },
  "made-nearby": {
    grid: "warm asymmetric mosaic constrained by a stable editorial grid",
    media: "tactile 4:5 object crops and varied campaign proportions",
    type: "human Lora headings with calm Source Sans 3 body copy",
    surface: "paper, tomato, cornflower, and moss fields with 18px soft corners",
    mobile: "the mosaic becomes a deliberate vertical sequence and gift paths move early",
  },
};

const controlsByCategory: Record<string, string[]> = {
  Navigation: ["wordmark", "links", "announcement", "alignment", "surface", "mobile menu"],
  Heroes: ["eyebrow", "heading", "copy", "actions", "media", "crop/focal point", "height", "image/text order"],
  Discovery: ["heading", "data binding", "item count", "columns", "filters", "sort", "card density"],
  Editorial: ["heading", "rich text", "media", "caption", "sequence", "alignment", "background"],
  "Product detail": ["product binding", "gallery", "options", "price", "quantity", "specifications", "related items"],
  Support: ["heading", "entries", "destinations", "disclosure state", "policy review state"],
  "Calls to action": ["heading", "copy", "action label", "destination", "surface", "alignment"],
  Footers: ["wordmark", "introduction", "navigation groups", "contact details", "social destinations", "surface"],
};

export type SectionDesignRecord = {
  themeId: string;
  sectionId: string;
  visualDescription: string;
  previewContent: string;
  defaultSettings: Record<string, string | number>;
  supportedControls: string[];
};

export function sectionDesign(themeId: string, pattern: Pattern): SectionDesignRecord {
  const treatment = treatments[themeId] || treatments["form-field"];
  return {
    themeId,
    sectionId: pattern.id,
    visualDescription: `${pattern.name}: ${treatment.grid}; ${treatment.media}; ${treatment.type}; ${treatment.surface}.`,
    previewContent: pattern.purpose,
    defaultSettings: {
      container: pattern.category === "Heroes" ? "wide" : "theme default",
      spacing: pattern.category === "Navigation" ? 24 : 72,
      mediaFit: "cover with editable focal point",
      mobile: treatment.mobile,
    },
    supportedControls: controlsByCategory[pattern.category] || ["content", "layout", "style", "visibility"],
  };
}

export const themeSectionMatrix = storefrontThemes.flatMap((theme) =>
  sectionCatalog.map((pattern) => sectionDesign(theme.id, pattern)),
);

export const themeComponentMatrix = storefrontThemes.flatMap((theme) => {
  const treatment = treatments[theme.id];
  return componentCatalog.map((component) => ({
    themeId: theme.id,
    componentId: component.id,
    visualDescription: `${component.name} inherits ${treatment.type}, ${treatment.surface}, and the active section’s ${treatment.grid}.`,
    previewContent: component.name,
    defaultSettings: {
      typography: "theme role",
      color: "semantic theme token",
      spacing: "8px scale",
      radius: theme.settings.radius,
    },
    supportedControls: ["content", "alignment", "theme token", "visibility", "semantic role"],
  }));
});

export function themeTreatment(themeId: string) {
  return treatments[themeId] || treatments["form-field"];
}

export const visualDimensionNames = [
  "pageComposition",
  "imageDirection",
  "typographyHierarchy",
  "navigation",
  "productCards",
  "spacingRhythm",
  "colorRoles",
  "distinctiveSections",
  "mobileComposition",
  "interactionMotion",
] as const;

const navigation: Record<string, string> = {
  "form-field": "slim expressive wordmark with clothing-first paths",
  "still-form": "centered compact identity with routine/category paths",
  "room-object": "left architectural wordmark with room-first browsing",
  "daily-ritual": "short bold category menu with format-first shopping",
  "northline-supply": "dark utility header with category and search priority",
  "arc-alloy": "minimal collection-led header with restrained utilities",
  "motion-practice": "high-contrast activity/category navigation",
  "made-nearby": "friendly gift-occasion navigation",
};
const interactions: Record<string, string> = {
  "form-field": "size chips/dialog affordance and subtle image transitions",
  "still-form": "routine disclosures and precise gallery controls",
  "room-object": "material selection and gallery detail dialog",
  "daily-ritual": "pack/format selection and preparation disclosures",
  "northline-supply": "functional filters, comparison, and specification disclosure",
  "arc-alloy": "focus-safe sizing dialog and restrained gallery transitions",
  "motion-practice": "direct filters and low-motion functional transitions",
  "made-nearby": "gift filters and optional merchant-story disclosures",
};

export const themeDimensionRecords = storefrontThemes.map((theme) => {
  const treatment = treatments[theme.id];
  return {
    themeId: theme.id,
    pageComposition: `${theme.variant}:${theme.homeOrder.join(">")}`,
    imageDirection: treatment.media,
    typographyHierarchy: treatment.type,
    navigation: navigation[theme.id],
    productCards: `${theme.variant} cards; radius ${theme.settings.radius}px; ${treatment.media}`,
    spacingRhythm: `${theme.settings.density}px section rhythm; ${treatment.grid}`,
    colorRoles: Object.values(theme.settings.colors).join("|"),
    distinctiveSections: theme.homeOrder.filter((section) => section !== "products").join("|"),
    mobileComposition: treatment.mobile,
    interactionMotion: `${interactions[theme.id]}; reduced-motion removes nonessential motion`,
  };
});

export const pairwiseDistinctness = themeDimensionRecords.flatMap((left, index) =>
  themeDimensionRecords.slice(index + 1).map((right) => {
    const differing = visualDimensionNames.filter((dimension) => left[dimension] !== right[dimension]);
    return {
      left: left.themeId,
      right: right.themeId,
      differing,
      passes: differing.length >= 5 && differing.includes("pageComposition"),
    };
  }),
);
