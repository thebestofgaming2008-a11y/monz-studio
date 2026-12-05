import type { Component, Editor } from "grapesjs";
import type { Theme, ThemeSettings } from "./themes";

// GrapesJS.find only sees mounted canvas nodes. Brand edits must also reach
// inactive pages, so use the model traversal rather than rendered elements.
export function findThemeComponents(
  root: Component,
  selector: string,
): Component[] {
  return root.findType((c) => {
    const element = document.createElement(c.get("tagName") || "div");
    element.className = c.getClasses().join(" ");
    for (const [key, value] of Object.entries(c.getAttributes())) {
      if (key.startsWith("data-")) element.setAttribute(key, String(value));
    }
    return element.matches(selector);
  });
}

export function componentText(c?: Component): string {
  if (!c) return "";
  const doc = new DOMParser().parseFromString(c.toHTML(), "text/html");
  return doc.body.textContent || "";
}

export function deduplicateStyles(editor: Editor) {
  const seen = new Set<string>();
  for (const rule of [...editor.Css.getRules()].reverse()) {
    const key = rule.toCSS();
    if (seen.has(key)) editor.Css.remove(rule);
    else seen.add(key);
  }
}

export function applyThemeSettings(
  editor: Editor,
  theme: Theme,
  instance: string,
  next: ThemeSettings,
) {
  const scope = `.mt-${instance}[data-theme-instance="${instance}"]`;
  // Keep settings overrides separate from the original section design and
  // merchant element styles. setRule updates in place instead of appending CSS.
  const set = (suffix: string, style: Record<string, string>, mobile = false) =>
    editor.Css.setRule(
      scope + suffix,
      style,
      mobile ? { atRuleType: "media", atRuleParams: "(max-width: 767px)" } : {},
    );
  set("", {
    ...Object.fromEntries(
      Object.entries(next.colors).map(([k, v]) => ["--" + k, v]),
    ),
    "--display": next.displayFont,
    "--body": next.bodyFont,
    "--space": next.density + "px",
    "--radius": next.radius + "px",
  });
  set("", { "--space": Math.round(next.density * 0.7) + "px" }, true);
  set(" .mt-wrap", { width: `min(calc(100% - 48px),${next.width}px)` });
  set(" .mt-wrap", { width: "calc(100% - 32px)" }, true);
  set(" .sf-wrap", { width: `min(calc(100% - 48px),${next.width}px)` });
  set(" .sf-wrap", { width: "calc(100% - 32px)" }, true);
  set(" .mt-header-inner", {
    "flex-direction": next.header === "expressive" ? "column" : "row",
  });
  set(" .mt-header-inner", { "flex-direction": "row" }, true);
  set(" .sf-header-row", {
    "flex-direction": next.header === "expressive" ? "column" : "row",
  });
  set(" .sf-header-row", { "flex-direction": "row" }, true);
  set(" .mt-wordmark", {
    "font-size": next.header === "expressive" ? "40px" : "26px",
  });
  set(" .mt-wordmark", { "font-size": "26px" }, true);
  set(" .sf-wordmark", {
    "font-size": next.header === "expressive" ? "38px" : "28px",
  });
  set(" .sf-wordmark", { "font-size": "28px" }, true);
  set(" .mt-footer-grid", {
    "grid-template-columns": next.footer === "compact" ? "1fr" : "2fr 1fr 1fr",
  });
  set(" .mt-footer-grid", { "grid-template-columns": "repeat(2,minmax(0,1fr))" }, true);
  set(" .sf-footer-grid", {
    "grid-template-columns": next.footer === "compact" ? "1fr" : "2fr 1fr 1fr",
  });
  set(" .sf-footer-grid", { "grid-template-columns": "1fr 1fr" }, true);
  set(" .mt-footer nav", {
    "flex-direction": next.footer === "compact" ? "row" : "column",
    "flex-wrap": "wrap",
    gap: next.footer === "compact" ? "24px" : "8px",
  });
  set(" .mt-footer nav", { "flex-direction": "column", gap: "4px" }, true);
  set(" .mt-card", {
    padding: next.card === "raised" ? "16px" : "0",
    background: next.card === "raised" ? "var(--surfaceRaised)" : "transparent",
    "border-radius": "var(--radius)",
  });
  set(" .sf-card", {
    padding: next.card === "raised" ? "16px" : "0",
    background: next.card === "raised" ? "var(--surfaceRaised)" : "transparent",
    "border-radius": "var(--radius)",
  });
  if (theme.id === "sunday-market") {
    set(" .mt-card:nth-child(even)", {
      "padding-top": next.card === "raised" ? "16px" : "32px",
    });
    set(
      " .mt-card:nth-child(even)",
      { "padding-top": next.card === "raised" ? "16px" : "0" },
      true,
    );
  }
  const roots = editor.Pages.getAll().flatMap((p) =>
    findThemeComponents(
      p.getMainComponent(),
      `[data-theme-instance="${instance}"]`,
    ),
  );
  roots.forEach((r) =>
    r.addAttributes({ "data-theme-settings": JSON.stringify(next) }),
  );
  deduplicateStyles(editor);
}
