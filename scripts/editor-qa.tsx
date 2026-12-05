import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import grapesjs, { type Editor } from "grapesjs";
import "grapesjs/dist/css/grapes.min.css";
import "../src/index.css";
import "../src/editor.css";
import { SectionCatalog } from "../src/SectionPicker";
import { SectionOutline } from "../src/SectionOutline";
import { PageComposer } from "../src/PageComposer";
const diagnostics: string[] = [];
window.addEventListener(
  "error",
  (e) => {
    const target = e.target as HTMLElement;
    diagnostics.push(
      JSON.stringify({
        message: e.message,
        tag: target?.tagName,
        src: target?.getAttribute?.("src"),
        href: target?.getAttribute?.("href"),
      }),
    );
  },
  true,
);
export function QA() {
  const host = useRef<HTMLDivElement>(null),
    [ed, setEd] = useState<Editor | null>(null),
    [tab, setTab] = useState("Add"),
    [dialog, setDialog] = useState(false),
    [result, setResult] = useState("");
  useEffect(() => {
    const e = grapesjs.init({
      container: host.current!,
      height: "620px",
      storageManager: false,
      telemetry: false,
      cssIcons: "/vendor/font-awesome-4.7.0/css/font-awesome.min.css",
      panels: { defaults: [] },
      projectData: {
        pages: [
          {
            id: "home",
            name: "Home",
            component:
              "<main><section><h1>Local verification</h1><p>This page is isolated from your workspace.</p></section></main>",
          },
        ],
      },
    });
    e.on("log:error", (value: unknown) => {
      const v = value as Event;
      diagnostics.push(
        JSON.stringify({
          message: String(value),
          type: v?.type,
          target: (v?.target as HTMLElement)?.outerHTML,
        }),
      );
    });
    e.on("load", () => setEd(e));
    return () => e.destroy();
  }, []);
  return (
    <>
      <header
        style={{ padding: 16, display: "flex", gap: 12, flexWrap: "wrap" }}
      >
        <strong>Local editor verification</strong>
        <button onClick={() => setTab("Add")}>Add</button>
        <button onClick={() => setTab("Outline")}>Outline</button>
        <button onClick={() => setDialog(true)}>Create page</button>
        <button
          onClick={() => {
            if (ed) {
              const p = ed.getProjectData();
              ed.loadProjectData(JSON.parse(JSON.stringify(p)));
              setResult("Reloaded " + ed.Pages.getAll().length + " pages");
            }
          }}
        >
          Save and reload locally
        </button>
        <button
          onClick={() =>
            setResult(diagnostics.join("\n") || "No captured errors")
          }
        >
          Diagnostics
        </button>
      </header>
      <p role="status">{result}</p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(230px,300px) minmax(0,1fr)",
          gap: 16,
        }}
      >
        <aside>
          {tab === "Add" ? (
            <SectionCatalog editor={ed} onInserted={() => setTab("Outline")} />
          ) : (
            <SectionOutline editor={ed} />
          )}
        </aside>
        <main ref={host} />
      </div>
      {ed && dialog && (
        <PageComposer
          editor={ed}
          onClose={() => setDialog(false)}
          onCreated={() => {
            setDialog(false);
            setTab("Outline");
          }}
        />
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<QA />);

