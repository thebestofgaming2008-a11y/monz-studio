import { useState } from "react";
import type { Editor } from "grapesjs";
import { Modal } from "./ui";
import { documentHtml } from "./export";
import {
  sectionCatalog,
  componentCatalog,
  instantiateSection,
  catalogCss,
  type Pattern,
} from "./sectionCatalog";
import { pageContent } from "./composerModel";
import { sectionDesign } from "./storefront/catalogDesign";

export function SectionCatalog({
  editor,
  onInserted,
}: {
  editor: Editor | null;
  onInserted: () => void;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [preview, setPreview] = useState<Pattern | null>(null);
  const [position, setPosition] = useState("end");
  const [error, setError] = useState("");
  const [mode, setMode] = useState("Sections");
  const selected = editor?.getSelected();
  const activeSection =
    selected?.closest("[data-section-key]") ||
    (selected?.getAttributes()["data-section-key"] ? selected : undefined);
  const definition = sectionCatalog.find(
    (p) => p.id === activeSection?.getAttributes()["data-section-key"],
  );
  const themeRoot = editor
    ? editor.Pages.getSelected()?.getMainComponent().find("[data-theme-instance]")[0]
    : undefined;
  const themeClass = themeRoot?.getClasses().find((name) => name.startsWith("mt-"));
  const themeId = themeRoot?.getAttributes()["data-theme-id"];
  const previewHtml = preview
    ? themeRoot && themeClass
      ? `<div class="${themeClass}" data-theme-instance="${themeRoot.getAttributes()["data-theme-instance"]}" data-theme-id="${themeRoot.getAttributes()["data-theme-id"]}">${preview.html}</div>`
      : preview.html
    : "";
  const patterns = sectionCatalog.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      `${p.name} ${p.purpose}`.toLowerCase().includes(search.toLowerCase()),
  );
  function installCss() {
    if (editor && !editor.Css.getRule(".mc-section"))
      editor.addStyle(catalogCss);
  }
  function insert() {
    if (!editor || !preview) return;
    const parent = pageContent(editor);
    if (!parent) return;
    installCss();
    const at =
      position === "start"
        ? 0
        : position === "after" && activeSection?.parent() === parent
          ? activeSection.index() + 1
          : parent.components().length;
    const added = parent.append(instantiateSection(preview), { at })[0];
    editor.select(added);
    editor.Canvas.scrollTo(added);
    setPreview(null);
    onInserted();
  }
  return (
    <div className="section-catalog">
      <div className="panel-title">
        <h3>Add to your page</h3>
        <p>Preview a section, then choose where it belongs.</p>
      </div>
      <div className="catalog-mode">
        {["Sections", "Components"].map((m) => (
          <button
            key={m}
            className={m === mode ? "selected" : ""}
            onClick={() => setMode(m)}
          >
            {m}
          </button>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
      {mode === "Sections" ? (
        <>
          <label className="catalog-field">
            Search sections
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Try gallery, story, FAQ…"
            />
          </label>
          <label className="catalog-field">
            Category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {["All", ...new Set(sectionCatalog.map((p) => p.category))].map(
                (c) => (
                  <option key={c}>{c}</option>
                ),
              )}
            </select>
          </label>
          <p className="panel-hint">{patterns.length} sections</p>
          <div className="catalog-list">
            {patterns.map((p) => (
              <button key={p.id} onClick={() => setPreview(p)}>
                <strong>{p.name}</strong>
                <span>
                  {themeId ? sectionDesign(String(themeId), p).visualDescription : p.purpose}
                </span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="panel-hint">
            {definition
              ? `Add inside ${definition.name}.`
              : "Select a section from this catalog to add compatible components."}
          </p>
          <div className="catalog-list">
            {componentCatalog
              .filter((c) => definition?.children.includes(c.id))
              .map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    if (!editor || !activeSection) return;
                    const container =
                      activeSection
                        .components()
                        .models.find((n) =>
                          n.getClasses().includes("mc-wrap"),
                        ) || activeSection;
                    if (container.components().length >= 100) {
                      setError(
                        "This section has reached its 100-component limit.",
                      );
                      return;
                    }
                    installCss();
                    const added = container.append(
                      `<div data-component-key="${c.id}" data-gjs-name="${c.name}">${c.html}</div>`,
                    )[0];
                    editor.select(added);
                    onInserted();
                  }}
                >
                  <strong>{c.name}</strong>
                  <span>Add inside the selected section</span>
                </button>
              ))}
          </div>
        </>
      )}
      {preview && (
        <Modal title={preview.name} onClose={() => setPreview(null)} wide>
          <p>
            {themeId
              ? sectionDesign(String(themeId), preview).visualDescription
              : preview.purpose}
          </p>
          <iframe
            className="section-preview"
            title={`${preview.name} section preview`}
            sandbox=""
            srcDoc={documentHtml({
              id: preview.id,
              name: preview.name,
              html: previewHtml,
              css: `${editor?.getCss() || ""}\n${catalogCss}`,
            })}
          />
          <label className="catalog-field">
            Insert position
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value)}
            >
              <option value="start">Start of page content</option>
              <option value="end">End of page content</option>
              <option
                value="after"
                disabled={
                  !activeSection ||
                  activeSection.parent() !==
                    (editor ? pageContent(editor) : undefined)
                }
              >
                After selected section
              </option>
            </select>
          </label>
          <button className="primary" onClick={insert}>
            Insert section
          </button>
        </Modal>
      )}
    </div>
  );
}
