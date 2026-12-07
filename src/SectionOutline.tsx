import { useEffect, useState } from "react";
import type { Editor, Component } from "grapesjs";
import { componentText } from "./themeModel";
import {
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Trash2,
  ArrowUp,
  ArrowDown,
  Square,
  Type,
  Image,
  Plus,
} from "lucide-react";
import {
  contentSections,
  duplicateSection,
  moveSection,
  toggleSection,
} from "./composerModel";
export function SectionOutline({
  editor,
  onAdd,
  onAddCanvas,
}: {
  editor: Editor | null;
  onAdd?: (parent?: Component) => void;
  onAddCanvas?: () => void;
}) {
  const [, refresh] = useState(0),
    [expanded, setExpanded] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!editor) return;
    const update = () => refresh((n) => n + 1);
    editor.on("update page component:selected component:deselected", update);
    return () => {
      editor.off("update page component:selected component:deselected", update);
    };
  }, [editor]);
  if (!editor) return null;
  const selected = editor.getSelected();
  const select = (c: Component) => {
    editor.select(c);
  };
  const row = (c: Component, depth = 0): React.ReactNode => {
    const children = c
      .components()
      .models.filter((n) => n.get("type") !== "textnode");
    const open = expanded.has(c.cid);
    const excerpt = c.is("text") ? componentText(c).trim().slice(0, 55) : "";
    const name = c.get("name") || excerpt || c.getName();
    const hidden = "hidden" in c.getAttributes();
    const Icon = c.is("image") ? Image : c.is("text") ? Type : Square;
    return (
      <div
        key={c.cid}
        role="treeitem"
        aria-selected={selected === c}
        aria-expanded={children.length ? open : undefined}
      >
        <div
          draggable
          onDragStart={(e) => {
            e.dataTransfer.setData("application/monz-layer", c.getId());
            e.dataTransfer.effectAllowed = "move";
          }}
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes("application/monz-layer")) {
              e.preventDefault();
              e.currentTarget.dataset.drop =
                e.clientY <
                e.currentTarget.getBoundingClientRect().top +
                  e.currentTarget.clientHeight / 2
                  ? "before"
                  : "after";
            }
          }}
          onDragLeave={(e) => {
            delete e.currentTarget.dataset.drop;
          }}
          onDrop={(e) => {
            e.preventDefault();
            const node = editor.Components.getById(
              e.dataTransfer.getData("application/monz-layer"),
            );
            const parent = c.parent();
            const after = e.currentTarget.dataset.drop === "after";
            delete e.currentTarget.dataset.drop;
            if (node && parent && node !== c && !node.contains(parent)) {
              node.move(parent, { at: c.index() + (after ? 1 : 0) });
              select(node);
            }
          }}
          className={`layer-row ${selected === c ? "selected" : ""}`}
          style={{ paddingLeft: 8 + depth * 14 }}
        >
          <button
            className="layer-chevron"
            aria-label={`${open ? "Collapse" : "Expand"} ${name}`}
            disabled={
              !children.length &&
              /^(img|input|br|hr)$/.test(c.get("tagName") || "")
            }
            onClick={() =>
              setExpanded((old) => {
                const next = new Set(old);
                if (open) next.delete(c.cid);
                else next.add(c.cid);
                return next;
              })
            }
          >
            <ChevronRight
              size={12}
              style={{
                transform: open ? "rotate(90deg)" : undefined,
                visibility:
                  children.length || c.get("tagName") === "section"
                    ? "visible"
                    : "hidden",
              }}
            />
          </button>
          <button
            className="layer-select"
            onClick={() => select(c)}
            onKeyDown={(e) => {
              if (!e.altKey && ["ArrowDown", "ArrowUp"].includes(e.key)) {
                e.preventDefault();
                const all = Array.from(
                  e.currentTarget
                    .closest("[role=tree]")!
                    .querySelectorAll<HTMLButtonElement>(".layer-select"),
                );
                const next =
                  all[
                    all.indexOf(e.currentTarget) +
                      (e.key === "ArrowDown" ? 1 : -1)
                  ];
                next?.focus();
                return;
              }
              if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
                e.preventDefault();
                moveSection(c, e.key === "ArrowUp" ? -1 : 1);
              }
              if (e.key === "Delete") {
                e.preventDefault();
                c.remove();
              }
            }}
          >
            <Icon size={13} />
            <span>{name}</span>
            {hidden && <EyeOff size={12} />}
          </button>
        </div>
        {open && (
          <div role="group">
            {children.map((child) => row(child, depth + 1))}
            {onAdd &&
              !/^(img|input|p|h[1-6]|span|a|button)$/.test(
                c.get("tagName") || "",
              ) && (
                <button className="add-inline-element" onClick={() => onAdd(c)}>
                  <Plus size={12} />
                  Add element
                </button>
              )}
          </div>
        )}
      </div>
    );
  };
  return (
    <div className="layers-panel">
      <details className="frame-layers" open>
        <summary>Page</summary>
        <div role="tree" aria-label="Page layers">
          {contentSections(editor).map((c) => row(c))}
        </div>
        {onAdd && (
          <button
            className="add-page-section"
            onClick={() => {
              editor.selectRemove(editor.getSelectedAll());
              onAdd();
            }}
          >
            <Plus size={14} />
            Add section
          </button>
        )}
      </details>
      <details className="frame-layers" open>
        <summary>On canvas</summary>
        <div role="tree" aria-label="Canvas objects">
          {editor.Canvas.getFrames()
            .filter((f) => f.get("monzCanvasObject"))
            .map((f) => (
              <div key={f.id}>
                {f
                  .getComponent()
                  .components()
                  .map((c: Component) => row(c))}
                <button
                  className="add-inline-element"
                  onClick={() => {
                    f.collection?.remove(f);
                    editor.trigger("update");
                  }}
                  aria-label="Remove canvas object"
                  title="Remove canvas object"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
        </div>
        {onAddCanvas && (
          <button className="add-canvas-element" onClick={onAddCanvas}>
            <Plus size={14} />
            Add element
          </button>
        )}
      </details>
      {!contentSections(editor).length && (
        <p className="panel-hint">No sections yet.</p>
      )}
      {selected && (
        <div className="layer-tools" aria-label="Selected layer actions">
          <button
            title="Move up · Alt+↑"
            aria-label="Move layer up"
            onClick={() => moveSection(selected, -1)}
          >
            <ArrowUp size={14} />
          </button>
          <button
            title="Move down · Alt+↓"
            aria-label="Move layer down"
            onClick={() => moveSection(selected, 1)}
          >
            <ArrowDown size={14} />
          </button>
          <button
            title="Duplicate"
            aria-label="Duplicate layer"
            onClick={() => {
              const clone = duplicateSection(selected);
              if (clone) select(clone);
            }}
          >
            <Copy size={14} />
          </button>
          <button
            title="Toggle visibility"
            aria-label="Toggle layer visibility"
            onClick={() => toggleSection(selected)}
          >
            <Eye size={14} />
          </button>
          <button
            title="Delete · Undo available"
            aria-label="Delete layer"
            onClick={() => selected.remove()}
          >
            <Trash2 size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
