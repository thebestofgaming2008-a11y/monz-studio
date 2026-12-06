// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import grapesjs from "grapesjs";
import { cleanProject } from "./project";
describe("canvas clipboard persistence", () => {
  it("preserves literal pasted markup as escaped text after clean and reload", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const editor = grapesjs.init({
      container: host,
      headless: true,
      storageManager: false,
      telemetry: false,
    });
    const raw = "Example <img src=x onerror=alert(1)> & text";
    const safe = cleanProject({
      pages: [
        {
          id: "home",
          component: {
            tagName: "p",
            components: [{ type: "textnode", content: raw }],
          },
        },
      ],
    });
    editor.loadProjectData(safe as object);
    const html = editor.getHtml();
    expect(html).toContain("&lt;img");
    expect(html).not.toContain("<img");
    expect(
      editor.Pages.getSelected()
        ?.getMainComponent()
        .components()
        .at(0)
        .get("content"),
    ).toBe(raw);
    editor.destroy();
    host.remove();
  });
  it("still rejects script parents and unsafe image attributes", () => {
    expect(
      cleanProject({
        tagName: "script",
        components: [{ type: "textnode", content: "alert(1)" }],
      }),
    ).toEqual({ tagName: "div", components: [] });
    expect(
      cleanProject({
        type: "image",
        attributes: { src: "javascript:alert(1)", onerror: "alert(1)" },
      }),
    ).toEqual({ type: "image", attributes: {} });
  });
});
