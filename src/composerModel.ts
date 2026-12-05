import type { Component, Editor } from "grapesjs";
import { findThemeComponents } from "./themeModel";

/** The editor's component tree remains authoritative. These helpers never mirror it. */
export function pageContent(editor: Editor): Component | undefined {
  const root = editor.Pages.getSelected()?.getMainComponent();
  if (!root) return;
  return findThemeComponents(root, "main")[0] || root;
}
export function contentSections(editor: Editor): Component[] {
  return (
    pageContent(editor)
      ?.components()
      .models.filter((c) => c.get("type") !== "textnode") || []
  );
}
export function moveSection(component: Component, delta: -1 | 1) {
  const parent = component.parent();
  if (!parent) return;
  const index = component.index(),
    next = index + delta;
  if (next < 0 || next >= parent.components().length) return;
  component.move(parent, { at: delta > 0 ? next + 1 : next });
}
export function duplicateSection(component: Component): Component | undefined {
  const parent = component.parent();
  if (!parent) return;
  const clone = component.clone();
  const idMap = new Map<string, string>();
  const visit = (node: Component, fn: (c: Component) => void) => {
    fn(node);
    node.components().forEach((c: Component) => visit(c, fn));
  };
  const originals: Component[] = [];
  visit(component, (c) => originals.push(c));
  let nodeIndex = 0;
  visit(clone, (c) => {
    const original = originals[nodeIndex++];
    const attrs = { ...c.getAttributes() };
    if (attrs.id) {
      const id = `element-${crypto.randomUUID()}`;
      idMap.set(String(attrs.id), id);
      attrs.id = id;
      if (original.getAttributes().id)
        idMap.set(String(original.getAttributes().id), id);
    }
    if (attrs["data-section-id"])
      attrs["data-section-id"] = `section-${crypto.randomUUID()}`;
    if(attrs["data-block-instance"])attrs["data-block-instance"]=crypto.randomUUID();
    c.setAttributes(attrs);
  });
  visit(clone, (c) => {
    const attrs = { ...c.getAttributes() };
    for (const key of [
      "for",
      "aria-controls",
      "aria-labelledby",
      "aria-describedby",
      "popovertarget",
    ]) {
      if (typeof attrs[key] === "string")
        attrs[key] = attrs[key]
          .split(" ")
          .map((id: string) => idMap.get(id) || id)
          .join(" ");
    }
    if (
      typeof attrs.href === "string" &&
      attrs.href.startsWith("#") &&
      idMap.has(attrs.href.slice(1))
    )
      attrs.href = `#${idMap.get(attrs.href.slice(1))}`;
    c.setAttributes(attrs);
  });
  return parent.components().add(clone, { at: component.index() + 1 });
}
export function toggleSection(component: Component) {
  const attrs = { ...component.getAttributes() };
  if ("hidden" in attrs) delete attrs.hidden;
  else attrs.hidden = true;
  component.setAttributes(attrs);
}
