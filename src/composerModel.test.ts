// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import grapesjs, { type Editor } from "grapesjs";
import {
  contentSections,
  duplicateSection,
  moveSection,
  toggleSection,
} from "./composerModel";
import { cleanProject } from "./project";
import { findThemeComponents as find } from "./themeModel";
let editor: Editor | undefined;
afterEach(() => {
  editor?.destroy();
  document.body.innerHTML = "";
});
function setup() {
  document.body.innerHTML = '<div id="editor"></div>';
  editor = grapesjs.init({
    container: "#editor",
    storageManager: false,
    telemetry: false,
    headless: true,
    projectData: {
      pages: [
        {
          id: "home",
          component:
            '<main><section data-section-id="first"><h1>Original copy</h1><button popovertarget="dialog">Open</button><div id="dialog" popover="auto">Details</div></section><section><p>Second</p></section></main>',
        },
      ],
    },
  });
  return editor;
}
describe("canonical section operations", () => {
  it("reorders and hides sections without removing content, and survives reload", () => {
    const ed = setup(),
      [first, second] = contentSections(ed);
    moveSection(first, 1);
    expect(contentSections(ed)[0].cid).toBe(second.cid);
    toggleSection(first);
    expect(first.getAttributes()).toHaveProperty("hidden");
    const saved = cleanProject(ed.getProjectData()) as object;
    ed.loadProjectData(saved);
    const restored = contentSections(ed);
    expect(restored[1].getAttributes()).toHaveProperty("hidden");
    expect(restored[1].toHTML()).toContain("Original copy");
    toggleSection(restored[1]);
    expect(restored[1].getAttributes()).not.toHaveProperty("hidden");
  });
  it("duplicates with independent IDs and remaps internal accessibility references", () => {
    const ed = setup(),
      first = contentSections(ed)[0];
    const clone = duplicateSection(first)!;
    expect(clone.getAttributes()["data-section-id"]).not.toBe(
      first.getAttributes()["data-section-id"],
    );
    const dialog = clone.findType((c) => "popover" in c.getAttributes())[0];
    expect(find(clone, "button")[0].getAttributes().popovertarget).toBe(
      dialog.getId(),
    );
    expect(
      first.findType((c) => "popover" in c.getAttributes())[0].getId(),
    ).toBe("dialog");
    expect(contentSections(ed)).toHaveLength(3);
  });
  it("does not move past page boundaries", () => {
    const ed = setup(),
      [first, second] = contentSections(ed);
    moveSection(first, -1);
    moveSection(second, 1);
    expect(contentSections(ed).map((c) => c.cid)).toEqual([
      first.cid,
      second.cid,
    ]);
  });
});
