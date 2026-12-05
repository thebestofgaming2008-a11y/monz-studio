import { useEffect, useState } from "react";
import type { Editor, Component } from "grapesjs";
import { ArrowUp, ArrowDown, Copy, Eye, EyeOff, Trash2 } from "lucide-react";
import {
  contentSections,
  moveSection,
  duplicateSection,
  toggleSection,
} from "./composerModel";

export function SectionOutline({ editor }: { editor: Editor | null }) {
  const [, refresh] = useState(0);
  const [expanded, setExpanded] = useState<string[]>([]);
  useEffect(() => {
    if (!editor) return;
    const update = () => refresh((n) => n + 1);
    editor.on("update page component:selected component:deselected", update);
    return () => {
      editor.off("update page component:selected component:deselected", update);
    };
  }, [editor]);
  if (!editor) return <p className="panel-hint">Opening page structure…</p>;
  const sections = contentSections(editor);
  const select = (component: Component) => {
    editor.select(component);
    editor.Canvas.scrollTo(component);
  };
  return (
    <div className="section-outline">
      <div className="panel-title">
        <h3>Page outline</h3>
        <p>Select a section to edit it. Use the arrows to reorder.</p>
      </div>
      {!sections.length && (
        <p className="panel-hint">
          This page is empty. Choose Add to insert your first section.
        </p>
      )}
      {sections.map((section, index) => {
        const id = section.cid,
          hidden = "hidden" in section.getAttributes();
        const name =
          section.get("name") ||
          section.getAttributes()["data-section-key"] ||
          section.getName();
        return (
          <div
            key={id}
            className={`outline-item ${editor.getSelected() === section ? "selected" : ""}`}
          >
            <button className="outline-name" onClick={() => select(section)}>
              {name}
              {hidden ? " · Hidden" : ""}
            </button>
            <div className="outline-actions">
              <button
                aria-label={`Move ${name} up`}
                disabled={index === 0}
                onClick={() => moveSection(section, -1)}
              >
                <ArrowUp size={14} />
              </button>
              <button
                aria-label={`Move ${name} down`}
                disabled={index === sections.length - 1}
                onClick={() => moveSection(section, 1)}
              >
                <ArrowDown size={14} />
              </button>
              <button
                aria-label={`Duplicate ${name}`}
                onClick={() => {
                  const clone = duplicateSection(section);
                  if (clone) select(clone);
                }}
              >
                <Copy size={14} />
              </button>
              <button
                aria-label={`${hidden ? "Show" : "Hide"} ${name}`}
                onClick={() => toggleSection(section)}
              >
                {hidden ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
              <button
                aria-label={`Remove ${name}`}
                onClick={() => {
                  section.remove();
                }}
              >
                <Trash2 size={14} />
              </button>
            </div>
            <button
              className="outline-expand"
              aria-expanded={expanded.includes(id)}
              onClick={() =>
                setExpanded((ids) =>
                  ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
                )
              }
            >
              {expanded.includes(id) ? "Hide elements" : "Show elements"}
            </button>
            {expanded.includes(id) && (
              <div className="outline-children">
                {section.components().models.map((child) => (
                  <button key={child.cid} onClick={() => select(child)}>
                    {child.getName()}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
