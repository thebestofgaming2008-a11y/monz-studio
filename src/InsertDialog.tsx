import { useState, useRef, useEffect } from "react";
import type { Editor, Component, Block } from "grapesjs";
import { Modal } from "./ui";
import { ContentLibrary } from "./contentBlocks";
import { BuilderSearch } from "./BuilderControls";
import DOMPurify from "dompurify";
function SectionMiniature({
  html,
  css,
  title,
}: {
  html: string;
  css: string;
  title: string;
}) {
  const host = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState(240);
  useEffect(() => {
    if (!host.current) return;
    const ro = new ResizeObserver(([e]) => setSize(e.contentRect.width));
    ro.observe(host.current);
    return () => ro.disconnect();
  }, []);
  return (
    <span ref={host} className="section-miniature">
      <iframe
        title={title}
        tabIndex={-1}
        sandbox=""
        style={{
          width: 600,
          height: 400,
          transform: "scale(" + size / 600 + ")",
          transformOrigin: "top left",
        }}
        srcDoc={
          "<style>body{margin:0}" +
          css.replace(/<\/style/gi, "") +
          "</style>" +
          DOMPurify.sanitize(html)
        }
      />
    </span>
  );
}
export function InsertDialog({
  editor,
  target,
  projectType,
  onClose,
}: {
  editor: Editor;
  target: Component | null;
  projectType: "content" | "store";
  onClose: () => void;
}) {
  const [mode, setMode] = useState(target ? "Elements" : "Sections"),
    [query, setQuery] = useState("");
  const blocks = editor.Blocks.getAll().filter((b: Block) => {
    const section = b.getCategoryLabel() === "Sections";
    return (
      (mode === "Sections" ? section : !section) &&
      String(b.getLabel()).toLowerCase().includes(query.toLowerCase())
    );
  });
  return (
    <Modal
      title={target ? "Add element" : "Add section"}
      onClose={onClose}
      wide
    >
      <div className="insert-catalog">
        <nav className="insert-modes" aria-label="Insert type">
          {["Sections", "Elements", "Interactive blocks"].map((name) => (
            <button
              key={name}
              aria-pressed={mode === name}
              onClick={() => setMode(name)}
            >
              {name}
            </button>
          ))}
        </nav>
        {mode === "Interactive blocks" ? (
          <ContentLibrary
            editor={editor}
            projectType={projectType}
            insertInto={target}
            onInserted={onClose}
          />
        ) : (
          <>
            <BuilderSearch
              label="Search elements and sections"
              value={query}
              onChange={setQuery}
            />
            <div className="native-insert-grid">
              {blocks.map((block) => {
                const html = block.getContent();
                return (
                  <button
                    key={block.id}
                    aria-label={String(block.getLabel())}
                    onClick={() => {
                      const parent =
                        target ||
                        editor.Pages.getSelected()?.getMainComponent();
                      const content =
                        typeof html === "function" ? html() : html;
                      if (!content) return;
                      const node = parent?.append(content)[0];
                      if (node) editor.select(node);
                      onClose();
                    }}
                  >
                    {typeof html === "string" && mode === "Sections" ? (
                      <SectionMiniature
                        title={`${String(block.getLabel())} section preview`}
                        html={html}
                        css={editor.getCss() || ""}
                      />
                    ) : (
                      <span className="element-insert-symbol">
                        {String(block.getLabel()).slice(0, 1)}
                      </span>
                    )}
                    <strong>{String(block.getLabel())}</strong>
                  </button>
                );
              })}
            </div>
            {!blocks.length && (
              <p className="panel-hint">No matching elements.</p>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
