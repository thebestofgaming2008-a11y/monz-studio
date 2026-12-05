import { findThemeComponents as find, applyThemeSettings } from "./themeModel";
// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import grapesjs, { type Component, type Editor } from "grapesjs";
import {
  themes,
  createThemePages,
  contrastWarnings,
  pageTypes,
} from "./themes";
import { cleanProject } from "./project";
import { documentHtml } from "./export";

let editor: Editor | undefined;
afterEach(() => {
  editor?.destroy();
  editor = undefined;
  document.body.innerHTML = "";
});
describe("original storefront themes", () => {
  it("has complete page sets, resolvable internal links, safe assets and no false commerce", () => {
    for (const theme of themes) {
      const pages = createThemePages(theme, theme.id);
      expect(pages.map((p) => p.type)).toEqual([...pageTypes]);
      expect(contrastWarnings(theme.settings)).toEqual([]);
      const ids = pages.map((p) => p.id);
      for (const p of pages) {
        const doc = new DOMParser().parseFromString(p.html, "text/html");
        expect(doc.querySelector("main")).not.toBeNull();
        expect(doc.querySelectorAll("h1")).toHaveLength(1);
        for (const a of doc.querySelectorAll('a[href^="#page:"]'))
          expect(ids).toContain(a.getAttribute("href")!.slice(6));
        expect(doc.querySelector('a[href="#"],form,script')).toBeNull();
        expect(doc.querySelectorAll("img:not([alt])")).toHaveLength(0);
        expect(p.html).not.toMatch(
          /€|verified purchase|free shipping|five.star/i,
        );
        expect(p.html).toContain('data-theme-review="required"');
      }
      const preview = createThemePages(theme, "preview", true);
      expect(
        preview.every((p) => p.html.includes("fictional sample content")),
      ).toBe(true);
      expect(preview.find((p) => p.type === "product")!.html).toContain(
        "Sample price",
      );
    }
  });
  it.each(themes)(
    "$name saves and reloads pages, content, order and tokens without replacing old content",
    (theme) => {
      document.body.innerHTML = '<div id="editor"></div>';
      editor = grapesjs.init({
        container: "#editor",
        headless: true,
        storageManager: false,
        panels: { defaults: [] },
        projectData: {
          pages: [
            {
              id: "existing",
              name: "Existing",
              component: "<h1>Keep this work</h1>",
            },
          ],
        },
      });
      const pages = createThemePages(theme, "roundtrip");
      editor.addStyle(pages[0].css);
      for (const p of pages)
        editor.Pages.add({ id: p.id, name: p.name, component: p.html });
      const home = editor.Pages.get(pages[0].id)!;
      const heading = find(home.getMainComponent(), "h1")[0];
      heading.components("My exact edited heading");
      const main = find(home.getMainComponent(), "main")[0];
      const first = main.components().at(0);
      first.move(main, { at: 3 });
      const order = main
        .components()
        .map((c: Component) => c.getAttributes()["data-section-key"]);
      const changed = {
        ...theme.settings,
        displayFont: "Verdana, sans-serif",
        colors: { ...theme.settings.colors, brandPrimary: "#113355" },
      };
      applyThemeSettings(editor, theme, "roundtrip", changed);
      const styleCount = editor.Css.getRules().length;
      for (let i = 0; i < 20; i++)
        applyThemeSettings(editor, theme, "roundtrip", {
          ...changed,
          density: 48 + (i % 6) * 8,
        });
      expect(editor.Css.getRules().length).toBe(styleCount);
      const root = find(home.getMainComponent(), "[data-theme-instance]")[0];
      root.addAttributes({ "data-theme-settings": JSON.stringify(changed) });
      const data = JSON.parse(
        JSON.stringify(cleanProject(editor.getProjectData())),
      );
      expect(
        new TextEncoder().encode(JSON.stringify(data)).length,
      ).toBeLessThan(400000);
      editor.loadProjectData(data);
      expect(editor.Pages.getAll()).toHaveLength(13);
      expect(
        editor.getHtml({
          component: editor.Pages.get("existing")!.getMainComponent(),
        }),
      ).toContain("Keep this work");
      const restored = editor.Pages.get(pages[0].id)!.getMainComponent();
      expect(editor.getHtml({ component: restored })).toContain(
        "My exact edited heading",
      );
      expect(
        find(restored, "main")[0]
          .components()
          .map((c: Component) => c.getAttributes()["data-section-key"]),
      ).toEqual(order);
      expect(
        find(restored, "[data-theme-instance]")[0].getAttributes()[
          "data-theme-settings"
        ],
      ).toContain("#113355");
      expect(editor.getCss({ component: restored })).toContain("#113355");
      expect(editor.getCss({ component: restored })).toContain("@media");
      const payload = editor.Pages.getAll().map((page) => ({
        id: page.getId(),
        name: page.getName(),
        html: editor!.getHtml({ component: page.getMainComponent() }),
        css: editor!.getCss({ component: page.getMainComponent() }),
      }));
      expect(
        new TextEncoder().encode(JSON.stringify(payload)).length,
      ).toBeLessThan(400000);
    },
  );
  it("exports linked pages through the existing sanitizer without dropping semantics", () => {
    const pages = createThemePages(themes[0], "export");
    const html = documentHtml(
      pages[0],
      undefined,
      "",
      Object.fromEntries(pages.map((p) => [p.id, p.id + ".html"])),
    );
    expect(html).toContain("export-collection.html");
    expect(html).toContain('aria-label="Mobile navigation"');
    expect(html).toContain('popovertarget="export-menu"');
    expect(html).toContain('popover="auto"');
    expect(html).toContain("prefers-reduced-motion");
    expect(html).not.toContain("<script");
  });
  it("warns on illegible custom foreground/background pairs", () => {
    const s = {
      ...themes[0].settings,
      colors: {
        ...themes[0].settings.colors,
        textPrimary: "#ffffff",
        pageBg: "#ffffff",
      },
    };
    expect(contrastWarnings(s)).toContain(
      "Body text needs at least 4.5:1 contrast.",
    );
  });
});

