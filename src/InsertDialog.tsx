import { useState, useRef, useEffect } from "react";
import type { Editor, Component, Block } from "grapesjs";
import { Modal } from "./ui";
import { ContentLibrary } from "./contentBlocks";
import { BuilderSearch } from "./BuilderControls";
import { X } from "lucide-react";
import { addCanvasObject, canvasPoint } from "./canvasStudio";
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
  canvasMode = false,
  onClose,
}: {
  editor: Editor;
  target: Component | null;
  projectType: "content" | "store";
  canvasMode?: boolean;
  onClose: () => void;
}) {
  const [mode, setMode] = useState(
      canvasMode ? "Interactive blocks" : target ? "Elements" : "Sections",
    ),
    [query, setQuery] = useState("");
  const blocks = editor.Blocks.getAll().filter((b: Block) => {
    const section = b.getCategoryLabel() === "Sections";
    return (
      (mode === "Sections" ? section : !section) &&
      String(b.getLabel()).toLowerCase().includes(query.toLowerCase())
    );
  });
  useEffect(() => {
    if (!canvasMode) return;
    editor.on("monz:library-inserted", onClose);
    return () => {
      editor.off("monz:library-inserted", onClose);
    };
  }, [editor, canvasMode, onClose]);
  const body = (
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
          canvasMode={canvasMode}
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
                  draggable={canvasMode}
                  onDragStart={(e) => {
                    e.dataTransfer.setData(
                      "application/monz-library",
                      JSON.stringify({ kind: "native", id: block.id }),
                    );
                    e.dataTransfer.effectAllowed = "copy";
                    document.body.classList.add("canvas-library-dragging");
                  }}
                  onDragEnd={() =>
                    document.body.classList.remove("canvas-library-dragging")
                  }
                  aria-label={String(block.getLabel())}
                  onClick={() => {
                    const parent =
                      target || editor.Pages.getSelected()?.getMainComponent();
                    const content = typeof html === "function" ? html() : html;
                    if (!content) return;
                    const area =
                      editor.Canvas.getElement().getBoundingClientRect();
                    const point = canvasPoint(
                      editor,
                      area.left + area.width * 0.6,
                      area.top + area.height * 0.35,
                    );
                    const node = canvasMode
                      ? addCanvasObject(
                          editor,
                          content as object,
                          point.x,
                          point.y,
                        )
                          .getComponent()
                          .components()
                          .at(0)
                      : parent?.append(content)[0];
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
  );
  return canvasMode ? (
    <section
      className="canvas-element-library"
      role="dialog"
      aria-label="Add canvas element"
    >
      <header>
        <h2>Add element</h2>
        <button aria-label="Close element library" onClick={onClose}>
          <X size={16} />
        </button>
      </header>
      {body}
    </section>
  ) : (
    <Modal
      title={target ? "Add element" : "Add section"}
      onClose={onClose}
      wide
    >
      {body}
    </Modal>
  );
}
