import { createRoot } from "react-dom/client";
import { useEffect, useRef, useState } from "react";
import grapesjs, { type Editor, type Component } from "grapesjs";
import "grapesjs/dist/css/grapes.min.css";
import "../src/index.css";
import "../src/contentEditor.css";
import {
  ContentLibrary,
  BlockSettings,
  registerContentBlocks,
  contentBlocks,
  blockFields,
  mountContentDocument,
} from "../src/contentBlocks";
import { cleanProject } from "../src/project";
import { documentHtml } from "../src/export";
export function QA() {
  const host = useRef<HTMLDivElement>(null),
    preview = useRef<HTMLIFrameElement>(null);
  const disposePreview=useRef<()=>void>(()=>{});
  useEffect(()=>()=>disposePreview.current(),[]);
  const [editor, setEditor] = useState<Editor | null>(null),
    [selection, setSelection] = useState<Component | null>(null),
    [type, setType] = useState<"content" | "store">("content"),
    [html, setHtml] = useState("");
  useEffect(() => {
    const e = grapesjs.init({
      container: host.current!,
      height: "650px",
      storageManager: false,
      telemetry: false,
      cssIcons: "",
      plugins: [registerContentBlocks],
      panels: { defaults: [] },
      projectData: {
        pages: [
          {
            id: "home",
            name: "Home",
            component: "<h1>Saved legacy heading</h1>",
          },
        ],
      },
    });
    e.on("load", () => setEditor(e));
    e.on("component:selected", setSelection);
    Object.assign(window, {
      contentQA: {
        entries: contentBlocks.map((b) => ({
          id: b.id,
          name: b.name,
          category: b.category,
        })),
        insert(id: string) {
          e.getWrapper()!.components().reset();
          const f = blockFields(id)[0];
          const props = f
            ? {
                [f.name]:
                  f.options.length > 1
                    ? f.options[1]
                    : f.numeric
                      ? (f.min ?? f.defaultValue)
                      : f.defaultValue,
              }
            : {};
          const block = e.addComponents({
            type: "monz-content-block",
            attributes: {
              "data-content-block": id,
              "data-block-version": "1",
              "data-block-props": JSON.stringify(props),
            },
          })[0];
          e.select(block);
          return props;
        },
        roundTrip() {
          const data = cleanProject(e.getProjectData());
          localStorage.setItem("content-qa-project", JSON.stringify(data));
          e.loadProjectData(
            JSON.parse(localStorage.getItem("content-qa-project")!),
          );
          return (
            JSON.stringify(cleanProject(e.getProjectData())) ===
            JSON.stringify(data)
          );
        },
        preview() {
          setHtml(
            documentHtml({
              id: "home",
              name: "Content",
              html: e.getHtml(),
              css: e.getCss() || "",
            }, "Content", "", {}, "_self", true),
          );
        },
        html() {
          return e.getHtml();
        },
      },
    });
    return () => e.destroy();
  }, []);
  return (
    <>
      <header style={{ display: "flex", gap: 12, padding: 16 }}>
        <strong>Content integration verification</strong>
        <select
          aria-label="Project type"
          value={type}
          onChange={(e) => setType(e.target.value as "content" | "store")}
        >
          <option value="content">Content Site</option>
          <option value="store">Online Store</option>
        </select>
      </header>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "260px minmax(0,1fr) 260px",
          height: 720,
          overflow: "auto",
          alignItems: "start",
        }}
      >
        <ContentLibrary
          editor={editor}
          projectType={type}
          onInserted={() => {}}
        />
        <div ref={host} />
        <BlockSettings selected={selection} />
      </div>
      <iframe
        title="Published output"
        ref={preview}
        srcDoc={html}
        style={{ width: "100%", height: 600, border: 0 }}
        sandbox="allow-same-origin allow-scripts"
        onLoad={() => {
          disposePreview.current();
          if (preview.current?.contentDocument)
            disposePreview.current=mountContentDocument(preview.current.contentDocument);
        }}
      />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<QA />);
