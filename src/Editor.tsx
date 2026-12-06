import { useEffect, useRef, useState } from "react";
import grapesjs, { type Editor as GEditor, type Component } from "grapesjs";
import basic from "grapesjs-blocks-basic";
import forms from "grapesjs-plugin-forms";
import "grapesjs/dist/css/grapes.min.css";
import { useConvex, useMutation, useQuery, useAction } from "convex/react";
import { ConvexError } from "convex/values";
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Eye,
  Upload,
  Download,
  Plus,
  X,
  Check,
  Loader2,
  Save,
  Globe2,
  Copy,
  Trash2,
  Image,
  Layers3,
  Settings2,
  History,
  File,
  ChevronRight,
  Palette,
  Ellipsis,
} from "lucide-react";
import JSZip from "jszip";
import DOMPurify from "dompurify";
import { api } from "../convex/_generated/api";
import type { Id, Doc } from "../convex/_generated/dataModel";
import { Modal } from "./ui";
import { errorText, field, cssValue } from "./utils";
import { documentHtml, type ExportPage } from "./export";
import "./editor.css";
import { ThemeLibrary } from "./ThemeLibrary";
import { ThemePanel } from "./ThemePanel";
import { type Theme } from "./themes";
import {
  allThemePageCount,
  createPagesForTheme,
} from "./storefront/storefrontThemes";
import { SitePreview } from "./SitePreview";
import { deduplicateStyles } from "./themeModel";
import { PageComposer } from "./PageComposer";
import { InsertDialog } from './InsertDialog';
import { CanvasTools } from "./CanvasTools";
import { SectionOutline } from "./SectionOutline";
import { BlockSettings, registerContentBlocks } from "./contentBlocks";
import "./contentEditor.css";

import './builderWorkspace.css';
import { publicationIssues } from "./publication";
import { InspectorFields } from "./InspectorFields";

function download(data: BlobPart, name: string, type = "application/json") {
  const u = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement("a");
  a.href = u;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
import { cleanProject } from "./project";
const baseCss =
  "body{font-family:Inter,Arial,sans-serif;color:#202b50;background:#fff}section{padding:64px 32px}h1,h2,h3,p{margin-top:0}h1{font-size:48px;line-height:1.1}h2{font-size:32px}p{line-height:1.7}a{color:#4263ff}.monz-container{max-width:1100px;margin:auto}.monz-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.monz-button{display:inline-block;background:#4263ff;color:white;padding:14px 24px;border-radius:8px;text-decoration:none}.monz-card{padding:28px;background:#f6f7fb;border-radius:12px}@media(max-width:767px){section{padding:40px 20px}h1{font-size:34px}.monz-grid{grid-template-columns:1fr}}@keyframes monz-fade{from{opacity:0}to{opacity:1}}@keyframes monz-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}@keyframes monz-zoom{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:scale(1)}}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}";
const sections: Record<string, string> = {
  "Blank section":
    '<section><div class="monz-container" style="min-height:100px"></div></section>',
  Hero: '<section style="background:#f1f3ff;padding:96px 32px"><div class="monz-container"><h1>Your heading</h1><p>Tell visitors what you do and why it matters.</p><a class="monz-button" href="#">Your call to action</a></div></section>',
  Navigation:
    '<header style="padding:24px 32px;display:flex;align-items:center;justify-content:space-between"><a href="/" style="font-weight:700;text-decoration:none">Your brand</a><nav style="display:flex;gap:24px"><a href="#about">About</a><a href="#contact">Contact</a></nav></header>',
  Features:
    '<section><div class="monz-container"><h2>What makes you different</h2><div class="monz-grid">' +
    Array.from(
      { length: 3 },
      () =>
        '<article class="monz-card"><h3>Feature title</h3><p>Describe the benefit in your own words.</p></article>',
    ).join("") +
    "</div></div></section>",
  "Image and text":
    '<section><div class="monz-container monz-grid" style="grid-template-columns:1fr 1fr"><div style="min-height:220px;background:#f1f3ff;display:flex;align-items:center;justify-content:center"><p>Add your image here</p></div><div><h2>Your story</h2><p>Add your own content.</p></div></div></section>',
  "Call to action":
    '<section style="text-align:center;background:#202b50;color:white"><h2>Make your next move</h2><p>Write a clear invitation.</p><a class="monz-button" href="#contact">Get in touch</a></section>',
  FAQ: '<section><div class="monz-container"><h2>Frequently asked questions</h2><details style="padding:20px;border-bottom:1px solid #e4e7ef"><summary>Your question</summary><p>Your answer.</p></details></div></section>',
  Footer:
    '<footer style="padding:40px 32px;background:#f6f7fb"><div class="monz-container"><h3>Your brand</h3><p>Add your contact information.</p><a href="#">Privacy policy</a></div></footer>',
};
function configure(ed: GEditor) {
  for (const [name, content] of Object.entries(sections))
    ed.Blocks.add(`section-${name}`, {
      label: name,
      category: "Sections",
      content,
      media:
        '<svg viewBox="0 0 48 32" width="40" height="28"><rect x="2" y="2" width="44" height="28" rx="3" fill="none" stroke="currentColor"/><path d="M8 10h20M8 16h32M8 22h14" stroke="currentColor"/></svg>',
    });
  ed.Blocks.add("divider", {
    label: "Divider",
    category: "Elements",
    content: '<hr style="border:0;border-top:1px solid #e4e7ef;margin:24px 0">',
  });
  ed.Blocks.add("spacer", {
    label: "Spacer",
    category: "Elements",
    content: '<div style="height:48px"></div>',
  });
  ed.Blocks.add("button", {
    label: "Button",
    category: "Elements",
    content: '<a href="#" class="monz-button">Button text</a>',
  });
  ed.Blocks.add("list", {
    label: "List",
    category: "Elements",
    content: "<ul><li>List item</li><li>List item</li></ul>",
  });
  ed.Blocks.add("heading", {
    label: "Heading",
    category: "Elements",
    content: "<h2>Your heading</h2>",
  });
  ed.Blocks.add("details", {
    label: "Accordion",
    category: "Elements",
    content:
      "<details><summary>Click to expand</summary><p>Your content.</p></details>",
  });
  ed.SelectorManager.setState("");

  ed.StyleManager.getProperty("Layout", "display")?.set("options", [
    { id: "block", label: "Block" },
    { id: "flex", label: "Flex" },
    { id: "grid", label: "Grid" },
    { id: "inline-block", label: "Inline block" },
    { id: "inline", label: "Inline" },
    { id: "none", label: "Hidden" },
  ]);
  ed.Blocks.remove("map");
}
const sectors = [
  {
    id: "Layout",
    name: "Advanced layout",
    open: false,
    buildProps: [
      "display",
      "position",
      "top",
      "right",
      "bottom",
      "left",
      "z-index",
      "overflow",
      "flex-direction",
      "justify-content",
      "align-items",
      "flex-wrap",
      "gap",
      "grid-template-columns",
      "grid-template-rows",
    ],
  },
  {
    name: "Size & spacing",
    open: false,
    buildProps: [
      "width",
      "height",
      "min-width",
      "min-height",
      "max-width",
      "max-height",
      "margin",
      "padding",
    ],
  },
  {
    name: "Typography",
    open: false,
    buildProps: [
      "font-family",
      "font-size",
      "font-weight",
      "letter-spacing",
      "line-height",
      "text-align",
      "color",
      "text-decoration",
      "text-transform",
      "text-shadow",
    ],
  },
  {
    name: "Background & border",
    open: false,
    buildProps: [
      "background-color",
      "background",
      "border",
      "border-radius",
      "box-shadow",
    ],
  },
  {
    name: "Effects",
    open: false,
    buildProps: ["opacity", "transform", "transition", "filter", "cursor"],
  },
];
export default function Editor({
  id,
  onBack,
}: {
  id: Id<"sites">;
  onBack: () => void;
}) {
  const site = useQuery(api.workspace.getSite, { id });
  return site ? (
    <EditorSession key={id} site={site} onBack={onBack} />
  ) : (
    <div className="loading">
      <Loader2 className="spin" /> Opening editor…
    </div>
  );
}
function EditorSession({
  site,
  onBack,
}: {
  site: Doc<"sites">;
  onBack: () => void;
}) {
  const [initialSite] = useState(site);
  const [loaded, setLoaded] = useState<Doc<"sites"> | null>(() =>
    site.activeSnapshot ? null : site,
  );
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const read = useAction(api.workspace.readSnapshot);
  useEffect(() => {
    if (!initialSite.activeSnapshot) return;
    let alive = true;
    void read({ id: initialSite._id })
      .then((result) => {
        if (alive) {
          setLoaded({
            ...initialSite,
            project: result.project,
            revision: result.revision,
          });
          setLoadError("");
        }
      })
      .catch((error) => {
        if (alive) setLoadError(errorText(error));
      });
    return () => {
      alive = false;
    };
  }, [initialSite, read, attempt]);
  if (loaded)
    return (
      <EditorLoaded
        site={{ ...site, project: loaded.project, revision: loaded.revision }}
        onBack={onBack}
      />
    );
  if (loadError)
    return (
      <div className="empty">
        <h2>Unable to open this draft</h2>
        <p role="alert">{loadError}</p>
        <button onClick={() => setAttempt((n) => n + 1)}>Retry</button>
        <button onClick={onBack}>Back to websites</button>
      </div>
    );
  return <div className="loading">Opening saved draft…</div>;
}
function EditorLoaded({
  site,
  onBack,
}: {
  site: Doc<"sites">;
  onBack: () => void;
}) {
  const [mobilePanel, setMobilePanel] = useState("Canvas");
  const [exporting,setExporting]=useState(false);
  const [themeBusy, setThemeBusy] = useState(false);
  const [previewPages, setPreviewPages] = useState<ExportPage[]>([]);
  const [previewDevice,setPreviewDevice] = useState("Desktop");
  const [insertTarget,setInsertTarget] = useState<Component | null>(null);
  const [themeEditor, setThemeEditor] = useState<GEditor | null>(null);
  const host = useRef<HTMLDivElement>(null),
    edRef = useRef<GEditor | null>(null),
    revision = useRef(site.revision),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    dirty = useRef(false),
    chain = useRef<Promise<number>>(Promise.resolve(site.revision)),
    ready = useRef(false),
    saveRef = useRef<(checkpoint?: string) => Promise<number>>(async () => 0);
  const pendingSnapshot = useRef<{
    project: string;
    revision: number;
    requestId: string;
    checkpoint?: string;
  } | null>(null);
  const [status, setStatus] = useState("All changes saved"),
    [error, setError] = useState(""),
    [left, setLeft] = useState("Layers"),
    [right, setRight] = useState("Content"),
    [selected, setSelected] = useState<Component | null>(null),
    [selectionTick, tick] = useState(0),
    [pages, setPages] = useState<{ id: string; name: string }[]>([]),
    [pageId, setPageId] = useState(""),
    [device, setDevice] = useState("Desktop"),
    [preview, setPreview] = useState<ExportPage | null>(null),
    [dialog, setDialog] = useState(""),
    [search] = useState(""),
    [publishing, setPublishing] = useState(false);
  const convex = useConvex(),
    save = useAction(api.workspace.saveSnapshot),
    readSnapshot = useAction(api.workspace.readSnapshot),
    publish = useMutation(api.workspace.publish),
    unpublish = useMutation(api.workspace.unpublish),
    settings = useMutation(api.workspace.settings),
    uploadUrl = useMutation(api.workspace.uploadUrl),
    addAsset = useMutation(api.workspace.addAsset);
  const assets = useQuery(api.workspace.assets),
    snapshotHistory = useQuery(
      api.workspace.snapshotHistory,
      left === "History" ? { id: site._id } : "skip",
    ),
    versions = useQuery(
      api.workspace.versions,
      left === "History" ? { id: site._id } : "skip",
    );
  function exportPages(): ExportPage[] {
    const ed = edRef.current!;
    return [...ed.Pages.getAll()]
      .sort(
        (a, b) =>
          Number(Boolean(b.get("monzHome"))) -
          Number(Boolean(a.get("monzHome"))),
      )
      .map((p) => ({
        id: String(p.getId()),
        name: p.getName() || "Page",
        html: ed.getHtml({ component: p.getMainComponent() }),
        css: ed.getCss({ component: p.getMainComponent() }) || "",
      }));
  }
  function saveNow(checkpoint?: string) {
    clearTimeout(timer.current);
    const ed = edRef.current;
    if (!ed) return Promise.resolve(revision.current);
    const snapshot = JSON.stringify(cleanProject(ed.getProjectData()));
    setStatus("Saving…");
    const op = chain.current
      .catch(() => revision.current)
      .then(async () => {
        // Reconcile an acknowledgement lost after commit before submitting newer edits.
        if (pendingSnapshot.current) {
          try {
            revision.current = await save({
              id: site._id,
              ...pendingSnapshot.current,
            });
            pendingSnapshot.current = null;
          } catch (error) {
            if (error instanceof ConvexError) pendingSnapshot.current = null;
            throw error;
          }
        }
        const request = {
          project: snapshot,
          revision: revision.current,
          requestId: crypto.randomUUID(),
          checkpoint,
        };
        pendingSnapshot.current = request;
        let rev: number;
        try {
          rev = await save({ id: site._id, ...request });
        } catch (error) {
          if (error instanceof ConvexError) pendingSnapshot.current = null;
          throw error;
        }
        pendingSnapshot.current = null;
        revision.current = rev;
        if (snapshot === JSON.stringify(cleanProject(ed.getProjectData()))) {
          dirty.current = false;
          ed.clearDirtyCount();
          setStatus("All changes saved");
        } else setStatus("Unsaved changes");
        return rev;
      });
    chain.current = op;
    op.catch((e) => {
      setError(errorText(e));
      setStatus("Save failed");
    });
    return op;
  }
  useEffect(() => {
    saveRef.current = saveNow;
  });
  useEffect(() => {
    if (!host.current) return;
    const ed = grapesjs.init({
      container: host.current,
      height: "100%",
      width: "auto",
      storageManager: false,
      telemetry: false,
      cssIcons: "/vendor/font-awesome-4.7.0/css/font-awesome.min.css",
      fromElement: false,
      noticeOnUnload: false,
      panels: { defaults: [] },
      blockManager: { appendTo: "#monz-blocks", appendOnClick: true },
      layerManager: { appendTo: "#monz-layers" },
      styleManager: { appendTo: "#monz-styles", sectors },
      traitManager: { appendTo: "#monz-traits" },
      selectorManager: {
        componentFirst: true,
        states: [
          { name: "hover", label: "Hover" },
          { name: "focus", label: "Focus" },
          { name: "active", label: "Pressed" },
        ],
      },
      deviceManager: {
        devices: [
          { id: "Desktop", name: "Desktop", width: "1200px", widthMedia: "" },
          { id: "Tablet", name: "Tablet", width: "820px", widthMedia: "991px" },
          { id: "Mobile", name: "Mobile", width: "390px", widthMedia: "767px" },
        ],
      },
      plugins: [basic, forms, registerContentBlocks],
      pluginsOpts: { [String(basic)]: { flexGrid: true } },
      assetManager: { upload: false, autoAdd: true },
      parser: { optionsHtml: { allowScripts: false, allowUnsafeAttr: false } },
      projectData: cleanProject(JSON.parse(site.project)) as object,
    });
    edRef.current = ed;
    ed.on('log:error',(event:unknown)=>{
      if(event && typeof event==='object' && 'target' in event){const target=(event as Event).target as HTMLElement|null;console.error('Editor resource failed',{type:(event as Event).type,tag:target?.tagName,url:target?.getAttribute?.('src') || target?.getAttribute?.('href')});}
    });
    configure(ed);
    const refreshPages = () => {
      setPages(
        ed.Pages.getAll().map((p) => ({
          id: String(p.getId()),
          name: p.getName() || "Page",
        })),
      );
      setPageId(String(ed.Pages.getSelected()?.getId() || ""));
    };
    ed.on("load", () => {
      setThemeEditor(ed);
      ed.Css.setRule("[hidden]", { display: "none !important" });
      document
        .getElementById("monz-selectors")
        ?.replaceChildren(ed.SelectorManager.render([]));
      if (!ed.Css.getRule(".monz-container")) ed.addStyle(baseCss);
      if (JSON.stringify(ed.getProjectData()).includes("data-theme-instance"))
        deduplicateStyles(ed);
      ready.current = true;
      dirty.current = false;
      ed.clearDirtyCount();
      refreshPages();
    });
    ed.on("component:selected", (c: Component) => {
      setSelected(c);
      tick((t) => t + 1);
    });
    ed.on("component:deselected", () => setSelected(ed.getSelected() || null));
    ed.on("component:update", () => tick((t) => t + 1));
    ed.on("page", refreshPages);
    ed.on("update", () => {
      if (!ready.current) return;
      dirty.current = true;
      setStatus("Unsaved changes");
      clearTimeout(timer.current);
      timer.current = setTimeout(
        () => void saveRef.current().catch(() => {}),
        1200,
      );
    });
    ed.on("asset:open", () => {
      void convex.query(api.workspace.assets).then((rows) => {
        ed.Assets.add(
          rows
            .filter((a) => a.type.startsWith("image/") && a.url)
            .map((a) => ({ src: a.url!, name: a.name })),
        );
      });
    });
    const before = (e: BeforeUnloadEvent) => {
      if (dirty.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    const keys = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        void saveRef.current("Manual save").catch(() => {});
      }
    };
    window.addEventListener("beforeunload", before);
    window.addEventListener("keydown", keys);
    return () => {
      ready.current = false;
      clearTimeout(timer.current);
      window.removeEventListener("beforeunload", before);
      window.removeEventListener("keydown", keys);
      ed.destroy();
      for (const id of [
        "monz-blocks",
        "monz-layers",
        "monz-styles",
        "monz-traits",
        "monz-selectors",
      ]) {
        document.getElementById(id)?.replaceChildren();
      }
      edRef.current = null;
    };
    // The editor owns its document; reactive server updates must never reset local edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [site._id]);
  useEffect(() => {
    const blocks = document.querySelectorAll<HTMLElement>(
      "#monz-blocks .gjs-block",
    );
    blocks.forEach((b) => {
      b.style.display = (b.textContent || "")
        .toLowerCase()
        .includes(search.toLowerCase())
        ? ""
        : "none";
    });
  }, [search, left]);
  async function upload(file: File) {
    setError("");
    if (file.size > 10 * 1024 * 1024) {
      setError("Files must be smaller than 10 MB.");
      return;
    }
    try {
      const url = await uploadUrl({});
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!r.ok) throw new Error("Upload failed.");
      const { storageId } = await r.json();
      const assetId = await addAsset({ storageId, name: file.name });
      const rows = await convex.query(api.workspace.assets);
      return rows.find(a=>a.id===assetId)?.url || undefined;
    } catch (e) {
      setError(errorText(e));
    }
  }
  async function zip() {
    const z = new JSZip();
    const ps = exportPages();
    const hasContentBlocks=ps.some(p=>p.html.includes('data-content-block'));
    if(hasContentBlocks){
      const response=await fetch('/content-runtime/manifest.json');
      if(!response.ok)throw new Error('Content runtime is unavailable. Rebuild before exporting.');
      const files=await response.json() as string[];
      for(let offset=0;offset<files.length;offset+=8)await Promise.all(files.slice(offset,offset+8).map(async path=>{const asset=await fetch('/'+path);if(!asset.ok)throw new Error('Missing export dependency: '+path);z.file(path,await asset.blob());}));
    }
    const issues = publicationIssues(ps);
    if (issues.length) throw new Error(issues.join(" "));
    const themeAssets = new Set(
      ps.flatMap((p) =>
        [...p.html.matchAll(/\/themes\/([a-z-]+-\d\.svg)/g)].map((m) => m[1]),
      ),
    );
    for (const name of themeAssets) {
      const response = await fetch(`/themes/${name}`);
      if (!response.ok)
        throw new Error(`Could not export theme artwork: ${name}`);
      z.file(`assets/themes/${name}`, await response.blob());
    }
    ps.forEach((p, i) =>
      z.file(
        i === 0 ? "index.html" : `${p.id}.html`,
        documentHtml(
          { ...p, html: p.html.replace(/\/themes\//g, "assets/themes/") },
          p.name,
          site.description,
          Object.fromEntries(
            ps.map((page, i) => [
              page.id,
              i === 0 ? "index.html" : `${page.id}.html`,
            ]),
          ),
        ).replace('</body>',hasContentBlocks?'<script type="module" src="content-runtime/index.js"></script></body>':'</body>'),
      ),
    );
    z.file(
      "monz-project.json",
      JSON.stringify(edRef.current!.getProjectData(), null, 2),
    );
    download(
      await z.generateAsync({ type: "blob" }),
      "website-export.zip",
      "application/zip",
    );
  }
  async function doPublish() {
    setPublishing(true);
    setError("");
    try {
      const ps = exportPages();
      const issues = publicationIssues(ps);
      if (issues.length) throw new Error(issues.join(" "));
      if (
        ps.some((p) =>
          /data-theme-sample=|data-theme-review="required"/.test(p.html),
        )
      ) {
        throw new Error(
          "Review each theme page in Themes → Page readiness before publishing. Replace prompts and review policies; commerce is not connected.",
        );
      }
      const rev = await saveNow("Published version");
      await publish({ id: site._id, pages: JSON.stringify(ps), revision: rev });
      setDialog("published");
    } catch (e) {
      setError(errorText(e));
    } finally {
      setPublishing(false);
    }
  }
  const selectedName = selected?.getName() || "No element selected";
  void selectionTick;
  function setAttr(name: string, value: string) {
    selected?.addAttributes({ [name]: value });
    tick((t) => t + 1);
  }
  function addPage() {
    const ed = edRef.current!;
    if (ed.Pages.getAll().length >= 50) {
      setError("Development limit: 50 pages per website.");
      return;
    }
    setDialog("create-page");
  }
  async function applyTheme(theme: Theme) {
    const ed = edRef.current;
    if (!ed) return;
    setThemeBusy(true);
    setError("");
    let before: object | undefined;
    try {
      const pageCount = allThemePageCount(theme);
      if (ed.Pages.getAll().length + pageCount > 50)
        throw new Error(
          `This theme needs ${pageCount} page slots. Create a new website or remove unneeded pages first.`,
        );
      await saveNow(`Before adding ${theme.name}`);
      before = ed.getProjectData();
      ready.current = false;
      const instance = `theme-${crypto.randomUUID().slice(0, 8)}`;
      const additions = createPagesForTheme(theme, instance);
      ed.addStyle(additions[0].css);
      additions.forEach((p) =>
        ed.Pages.add({
          id: p.id,
          name: p.name,
          component: p.html,
          monzPageType: p.type,
        }),
      );
      if (
        new TextEncoder().encode(JSON.stringify(ed.getProjectData())).length >
        4_000_000
      )
        throw new Error(
          "This website would exceed its storage limit. Add this theme to a new website instead.",
        );
      ed.Pages.select(additions[0].id);
      ready.current = true;
      await saveNow(`Added ${theme.name}`);
      setDialog("");
      setLeft("Themes");
    } catch (e) {
      if (before) ed.loadProjectData(before);
      setError(errorText(e));
    } finally {
      ready.current = true;
      setThemeBusy(false);
    }
  }
  return (
    <div className="editor-app">
      <header className="editor-header">
        <button
          className="icon"
          title="Back to websites"
          onClick={async () => {
            try {
              if (dirty.current) await saveNow();
              onBack();
            } catch {
              /* Save errors are displayed by saveNow. */
            }
          }}
        >
          <ArrowLeft size={19} />
        </button>
        <div className="editor-title">
          <strong>{site.name}</strong>
          <span>
            {status === "Saving…" ? (
              <Loader2 className="spin" size={12} />
            ) : status === "All changes saved" ? (
              <Check size={12} />
            ) : null}
            {status}
          </span>
        </div>
        <div className="header-page">        <select
          aria-label="Current page"
          value={pageId}
          onChange={(e) => edRef.current?.Pages.select(e.target.value)}
        >
          {pages.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
</div>
        <div className="editor-actions">
          <button
            className="icon"
            title="Undo"
            disabled={!themeEditor?.UndoManager.hasUndo()}
            onClick={() => edRef.current?.UndoManager.undo()}
          >
            <Undo2 size={17} />
          </button>
          <button
            className="icon"
            title="Redo"
            disabled={!themeEditor?.UndoManager.hasRedo()}
            onClick={() => edRef.current?.UndoManager.redo()}
          >
            <Redo2 size={17} />
          </button>
          <button
            aria-label="Preview"
            onClick={() => {
              setPreviewPages(exportPages());
              setPreview(
                exportPages().find((p) => p.id === pageId) || exportPages()[0],
              );
            }}
          >
            <Eye size={16} />
            <span>Preview</span>
          </button>
          <button
            aria-label="Save"
            onClick={() => void saveNow("Manual save").catch(() => {})}
          >
            <Save size={16} />
            <span>Save</span>
          </button>
          <button
            className="primary"
            disabled={publishing}
            aria-label="Publish"
            onClick={() => setDialog("publish")}
          >
            <Globe2 size={16} />
            <span>Publish</span>
          </button>
        </div>
        <details className="builder-more" onKeyDown={e=>{if(e.key==="Escape"){e.currentTarget.open=false;e.currentTarget.querySelector("summary")?.focus();}}} onClick={e=>{if((e.target as HTMLElement).closest("button"))e.currentTarget.open=false;}}><summary aria-label="Editor menu" title="Editor menu"><Ellipsis size={18}/></summary><div className="toolbar-end"><button onClick={()=>setDialog("settings")}><Settings2 size={15}/> Site settings</button><button className="compact-menu-history" disabled={!themeEditor?.UndoManager.hasUndo()} onClick={()=>edRef.current?.UndoManager.undo()}><Undo2 size={15}/> Undo</button><button className="compact-menu-history" disabled={!themeEditor?.UndoManager.hasRedo()} onClick={()=>edRef.current?.UndoManager.redo()}><Redo2 size={15}/> Redo</button><button onClick={()=>{setLeft("Themes");setMobilePanel("Insert");}}><Palette size={15}/> Appearance</button><button onClick={()=>{setLeft("History");setMobilePanel("Insert");}}><History size={15}/> Version history</button>
          {site.projectType!=='content'&&<button title="Browse themes" onClick={() => setDialog("themes")}>
            <Palette size={15} /> Themes
          </button>}
          <button
            onClick={() =>
              download(
                JSON.stringify(edRef.current?.getProjectData(), null, 2),
                `${site.slug}.json`,
              )
            }
            title="Download editable project"
          >
            <Download size={15} /> Project
          </button>
          <button disabled={exporting} onClick={() => {setExporting(true);void zip().catch(e=>setError(errorText(e))).finally(()=>setExporting(false));}}>
            <Download size={15} /> {exporting?'Exporting…':'HTML ZIP'}
          </button>
          <button onClick={() => setDialog("import")}>
            <Upload size={15} /> Import
          </button>
        </div></details>
      </header>
      {error && (
        <div className="editor-error" role="alert">
          {error}
          <button onClick={() => setError("")} aria-label="Dismiss error">
            <X size={14} />
          </button>
        </div>
      )}
      <nav className="mobile-editor-nav" aria-label="Editor panels">{['Insert','Canvas','Properties'].map(p=><button key={p} className={mobilePanel===p?'selected':''} aria-pressed={mobilePanel===p} onClick={()=>setMobilePanel(p)}>{p==='Insert'?'Pages & blocks':p}</button>)}</nav>
      <div className="editor-workspace" data-mobile={mobilePanel} data-panel={left} data-selection={Boolean(selected)}>
        <aside className="editor-left">
          <div className="editor-nav">
            {["Pages", "Layers", "Assets"].map(
              (t) => (
                <button
                  className={left === t ? "selected" : ""}
                  key={t}
                  onClick={() => setLeft(t)}
                  title={t}
                >
                  {t === "Insert" ? (
                    <Plus size={17} />
                  ) : t === "Layers" ? (
                    <Layers3 size={17} />
                  ) : t === "Pages" ? (
                    <File size={17} />
                  ) : t === "Assets" ? (
                    <Image size={17} />
                  ) : t === "Themes" ? (
                    <Palette size={17} />
                  ) : (
                    <History size={17} />
                  )}
                  <span>
                    {t === "Insert"
                      ? "Add"
                      : t === "Layers"
                        ? "Layers"
                        : t === "Themes"
                          ? "Theme"
                          : t}
                  </span>
                </button>
              ),
            )}
          </div>
          <div className="left-content">
            {left === "Themes" && site.projectType==='content' && <div className="panel-title"><h3>Page appearance</h3><p>Select an element and use Style to change typography, spacing and surfaces. Content blocks keep their own styles separate from the editor.</p></div>}
            {left === "Themes" && site.projectType!=='content' && (
              <ThemePanel
                editor={themeEditor}
                openLibrary={() => setDialog("themes")}
              />
            )}
            <div hidden><div id="monz-blocks" /></div>
            <div hidden={left !== "Layers"}>
              <SectionOutline editor={themeEditor} onAdd={(target)=>{setInsertTarget(target||null);setDialog("insert");}} />
              <div id="monz-layers" hidden />
            </div>
            {left === "Pages" && (
              <>
                <div className="panel-title">
                  <h3>Pages</h3>
                  <button onClick={addPage}>
                    <Plus size={14} />
                    Add page
                  </button>
                </div>
                {pages.map((p) => (
                  <div
                    className={
                      "page-item " + (p.id === pageId ? "selected" : "")
                    }
                    key={p.id}
                  >
                    <button onClick={() => edRef.current?.Pages.select(p.id)}>
                      <File size={15} />
                      {p.name}
                    </button>
                    <details className="page-actions"><summary aria-label={`Actions for ${p.name}`}><Ellipsis size={14}/></summary><div>
                    <button
                      className="icon"
                      title="Set as homepage"
                      onClick={() => {
                        const ed = edRef.current!;
                        ed.Pages.getAll().forEach((page) =>
                          page.set("monzHome", page.getId() === p.id),
                        );
                        ed.trigger("update");
                        setStatus(
                          "Homepage selected — save or publish to apply",
                        );
                      }}
                    >
                      <Globe2 size={13} /><span>Set as homepage</span>
                    </button>
                    <button
                      className="icon"
                      title="Rename page"
                      onClick={() => {
                        const name = prompt("Page name", p.name);
                        if (name?.trim()) {
                          edRef.current?.Pages.get(p.id)?.set(
                            "name",
                            name.trim(),
                          );
                          setPages((ps) =>
                            ps.map((x) =>
                              x.id === p.id ? { ...x, name: name.trim() } : x,
                            ),
                          );
                        }
                      }}
                    >
                      Rename
                    </button>
                    <button
                      className="icon"
                      title="Duplicate page"
                      disabled={pages.length >= 50}
                      onClick={() => {
                        const ed = edRef.current!,
                          original = ed.Pages.get(p.id)!;
                        if (ed.Pages.getAll().length >= 50) {
                          setError("Development limit: 50 pages per website.");
                          return;
                        }
                        const next = ed.Pages.add({
                          id: p.id + "-" + crypto.randomUUID().slice(0, 4),
                          name: p.name + " copy",
                          component: original.getMainComponent().toJSON(),
                        });
                        if (next) ed.Pages.select(next);
                      }}
                    >
                      <Copy size={13} /><span>Duplicate</span>
                    </button>
                    <button
                      className="icon"
                      title="Delete page"
                      disabled={pages.length < 2}
                      onClick={() => {
                        if (confirm(`Delete ${p.name}?`))
                          edRef.current?.Pages.remove(p.id);
                      }}
                    >
                      <Trash2 size={13} /><span>Delete</span>
                    </button>
                    </div></details>
                  </div>
                ))}
              </>
            )}
            {left === "Assets" && (
              <>
                <div className="panel-title">
                  <h3>Asset library</h3>
                  <p>Your images and documents.</p>
                  <label className="button upload-button">
                    <Upload size={15} />
                    Upload file
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
                      onChange={(e) => {
                        if (e.target.files?.[0]) void upload(e.target.files[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
                <div className="asset-list">
                  {assets?.length ? (
                    assets.map((a) => (
                      <button
                        key={a.id}
                        title={a.name}
                        draggable={a.type.startsWith("image/")}
                        onDragStart={e=>{if(a.url)e.dataTransfer.setData("application/monz-image",a.url);}}
                        onClick={() => {
                          if (!a.url) return;
                          const ed = edRef.current!;
                          if (a.type.startsWith("image/")) {
                            ed.Assets.add({ src: a.url, name: a.name });
                            if (ed.getSelected()?.is("image"))
                              ed.getSelected()!.set("src", a.url);
                            else
                              ed.addComponents({
                                type: "image",
                                src: a.url,
                                attributes: { alt: a.name },
                                style: { "max-width": "100%" },
                              });
                          } else if (ed.getSelected())
                            ed.getSelected()!.addAttributes({ href: a.url });
                        }}
                      >
                        {a.type.startsWith("image/") && a.url ? (
                          <img src={a.url} alt={a.name} />
                        ) : (
                          <File size={30} />
                        )}
                        <span>{a.name}</span>
                        <small>{Math.ceil(a.size / 1024)} KB</small>
                      </button>
                    ))
                  ) : (
                    <p className="panel-hint">
                      Upload an image to start your asset library. Maximum file
                      size: 10 MB.
                    </p>
                  )}
                </div>
              </>
            )}
            {left === "History" && (
              <>
                <div className="panel-title">
                  <h3>Restore points</h3>
                  <p>Created on manual save and publish. Latest 30 retained.</p>
                  <button
                    onClick={() =>
                      void saveNow("Restore point").catch(() => {})
                    }
                  >
                    <Plus size={14} />
                    Create restore point
                  </button>
                </div>
                {snapshotHistory?.map((v) => (
                  <button
                    className="version-item"
                    key={v.id}
                    onClick={async () => {
                      if (
                        !confirm(
                          "Restore this snapshot? Your current work will be saved first.",
                        )
                      )
                        return;
                      try {
                        await saveNow("Before restore");
                        const snapshot = await readSnapshot({
                          id: site._id,
                          snapshotId: v.id,
                        });
                        edRef.current?.loadProjectData(
                          cleanProject(JSON.parse(snapshot.project)) as object,
                        );
                        await saveNow(`Restored revision ${v.revision}`);
                      } catch (error) {
                        setError(errorText(error));
                      }
                    }}
                  >
                    <History size={16} />
                    <span>
                      <strong>{v.label}</strong>
                      <small>
                        {new Date(v.createdAt).toLocaleString()} · r{v.revision}
                      </small>
                    </span>
                  </button>
                ))}
                {versions?.map((v) => (
                  <button
                    className="version-item"
                    key={v._id}
                    onClick={async () => {
                      if (
                        !confirm(
                          "Restore this version? Your current work will be saved as a restore point first.",
                        )
                      )
                        return;
                      try {
                        await saveNow("Before restore");
                        edRef.current?.loadProjectData(
                          cleanProject(JSON.parse(v.project)) as object,
                        );
                        await saveNow("Restored version");
                      } catch (e) {
                        setError(errorText(e));
                      }
                    }}
                  >
                    <History size={16} />
                    <span>
                      <strong>{v.label}</strong>
                      <small>
                        {new Date(v._creationTime).toLocaleString()} · r
                        {v.revision}
                      </small>
                    </span>
                    <ChevronRight size={14} />
                  </button>
                ))}
                {!versions?.length && !snapshotHistory?.length && (
                  <p className="panel-hint">
                    No restore points yet. Use Save to create one.
                  </p>
                )}
              </>
            )}
          </div>
        </aside>
        <main className="canvas-region">
          <CanvasTools editor={themeEditor} onDevice={setDevice} onUpload={upload} onError={setError} onPreview={d=>{setPreviewDevice(d);const ps=exportPages();setPreviewPages(ps);setPreview(ps.find(p=>p.id===pageId)||ps[0]);}}/><div ref={host} className="grapes-host" />
        </main>
        <aside className="editor-right">
          <div className="selection-heading">
            <strong>{selectedName}</strong>{selected&&<button className="icon" aria-label="Deselect element" title="Deselect element" onClick={()=>edRef.current?.selectRemove(selected)}><X size={14}/></button>}
          </div>
          <div className="inspector-tabs">
            {["Content", "Design", "Advanced"].map(
              (t) => (
                <button
                  key={t}
                  className={right === t ? "selected" : ""}
                  onClick={() => setRight(t)}
                >
                  {t}
                </button>
              ),
            )}
          </div>
          <div className="inspector-content">
            {!selected && <div className="inspector-idle"><Layers3 size={24}/><h3>Select an element</h3><p>Choose a section on the left or click an element on the canvas.</p><span>Double-click text to edit</span></div>}
            {right === "Content" && <BlockSettings selected={selected} />}
            {selected && right === "Content" && !selected.getAttributes()["data-content-block"] && (
              <InspectorFields
                editor={themeEditor}
                selected={selected}
                group={right}
                refresh={() => tick((t) => t + 1)}
              />
            )}
            {right === "Design" && selected && <><div className="inspector-scope">{device === "Mobile" ? "Phone" : device}<span>Responsive settings</span></div><details className="property-section" open><summary>Layout</summary><InspectorFields editor={themeEditor} selected={selected} group="Layout" refresh={()=>tick(t=>t+1)}/></details><details className="property-section"><summary>Visibility</summary><InspectorFields editor={themeEditor} selected={selected} group="Visibility" refresh={()=>tick(t=>t+1)}/></details></>}
            <div hidden={right !== "Design" || !selected}>
              <div id="monz-selectors" />
              <div id="monz-styles" />
            </div>
            <div hidden={right !== "Advanced" || !selected}>
              <div id="monz-traits" />
              {selected ? (
                <div className="custom-properties">
                  <label>
                    Element name
                    <input
                      value={selected.get("name") || ""}
                      placeholder={selected.getName()}
                      onChange={(e) => {
                        selected.set("name", e.target.value);
                        tick((t) => t + 1);
                      }}
                    />
                  </label>
                  <label>
                    HTML tag
                    <select
                      value={selected.get("tagName")}
                      onChange={(e) => {
                        selected.set("tagName", e.target.value);
                        tick((t) => t + 1);
                      }}
                    >
                      {[
                        "div",
                        "section",
                        "header",
                        "footer",
                        "main",
                        "article",
                        "aside",
                        "nav",
                        "h1",
                        "h2",
                        "h3",
                        "h4",
                        "p",
                        "span",
                        "a",
                        "button",
                        "img",
                        "ul",
                        "li",
                        "form",
                        "input",
                        "textarea",
                        "select",
                        "option",
                        "details",
                        "summary",
                        "video",
                      ].map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  {selected.is("link") && (
                    <label>
                      Link to page
                      <select
                        value={
                          String(
                            selected.getAttributes().href || "",
                          ).startsWith("#page:")
                            ? String(selected.getAttributes().href).slice(6)
                            : ""
                        }
                        onChange={(e) =>
                          setAttr(
                            "href",
                            e.target.value ? "#page:" + e.target.value : "#",
                          )
                        }
                      >
                        <option value="">Custom link / anchor</option>
                        {pages.map((p) => (
                          <option value={p.id} key={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    Element ID
                    <input
                      value={selected.getAttributes().id || ""}
                      onChange={(e) => setAttr("id", e.target.value)}
                    />
                  </label>
                  <label>
                    Accessible label
                    <input
                      value={selected.getAttributes()["aria-label"] || ""}
                      onChange={(e) => setAttr("aria-label", e.target.value)}
                    />
                  </label>
                  {selected.is("image") && (
                    <label>
                      Alternative text
                      <input
                        value={selected.getAttributes().alt || ""}
                        onChange={(e) => setAttr("alt", e.target.value)}
                      />
                    </label>
                  )}
                  <button
                    onClick={() => {
                      const clone = selected.clone();
                      selected
                        .parent()
                        ?.append(clone, { at: selected.index() + 1 });
                      edRef.current?.select(clone);
                    }}
                  >
                    <Copy size={14} /> Duplicate element
                  </button>
                  <button className="danger" onClick={() => selected.remove()}>
                    <Trash2 size={14} /> Remove element
                  </button>
                </div>
              ) : (
                <p className="panel-hint">
                  Select an element on the canvas or in Layers.
                </p>
              )}
            </div>
            {right === "Advanced" &&
              (selected ? (
                <div className="custom-properties">
                  <label>
                    Entrance animation
                    <select
                      value={cssValue(
                        selected.getStyle()["animation-name"],
                        "none",
                      )}
                      onChange={(e) => {
                        selected.addStyle({
                          "animation-name": e.target.value,
                          "animation-duration": "600ms",
                          "animation-fill-mode": "both",
                          "animation-timing-function": "ease-out",
                        });
                        tick((t) => t + 1);
                      }}
                    >
                      <option value="none">None</option>
                      <option value="monz-fade">Fade in</option>
                      <option value="monz-rise">Rise in</option>
                      <option value="monz-zoom">Zoom in</option>
                    </select>
                  </label>
                  <label>
                    Duration (ms)
                    <input
                      type="number"
                      min="0"
                      max="10000"
                      value={parseFloat(
                        cssValue(
                          selected.getStyle()["animation-duration"],
                          "600",
                        ),
                      )}
                      onChange={(e) => {
                        selected.addStyle({
                          "animation-duration": e.target.value + "ms",
                        });
                        tick((t) => t + 1);
                      }}
                    />
                  </label>
                  <label>
                    Delay (ms)
                    <input
                      type="number"
                      min="0"
                      max="10000"
                      value={parseFloat(
                        cssValue(selected.getStyle()["animation-delay"], "0"),
                      )}
                      onChange={(e) => {
                        selected.addStyle({
                          "animation-delay": e.target.value + "ms",
                        });
                        tick((t) => t + 1);
                      }}
                    />
                  </label>
                  <label>
                    Easing
                    <select
                      value={cssValue(
                        selected.getStyle()["animation-timing-function"],
                        "ease-out",
                      )}
                      onChange={(e) => {
                        selected.addStyle({
                          "animation-timing-function": e.target.value,
                        });
                        tick((t) => t + 1);
                      }}
                    >
                      {[
                        "linear",
                        "ease",
                        "ease-in",
                        "ease-out",
                        "ease-in-out",
                      ].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                  <p className="panel-hint">
                    Hover and focus styles are available in the Style state
                    selector. Published animations respect reduced-motion
                    preferences.
                  </p>
                </div>
              ) : (
                <p className="panel-hint">
                  Select an element to add an effect.
                </p>
              ))}
          </div>
        </aside>
      </div>
      {dialog === "insert" && themeEditor && <InsertDialog editor={themeEditor} target={insertTarget} projectType={site.projectType??'store'} onClose={()=>{setDialog("");setLeft("Layers");}}/>}
      {preview && (
        <SitePreview
          initialDevice={previewDevice}
          pages={previewPages}
          initialId={preview.id}
          description={site.description}
          onClose={() => setPreview(null)}
        />
      )}
      {dialog === "themes" && (
        <ThemeLibrary
          onClose={() => {
            if (!themeBusy) setDialog("");
          }}
          onApply={(t) => void applyTheme(t)}
          busy={themeBusy}
          error={error}
        />
      )}
      {dialog === "create-page" && themeEditor && (
        <PageComposer
          editor={themeEditor}
          projectType={site.projectType ?? 'store'}
          onClose={() => setDialog("")}
          onCreated={() => {
            setDialog("");
            setLeft("Layers");
          }}
        />
      )}
      {dialog === "publish" && (
        <Modal title="Publish website" onClose={() => setDialog("")}>
          <p>
            Your saved pages will be accessible at this development address:
          </p>
          <code>
            {location.origin}/s/{site.slug}
          </code>
          <p className="muted">
            Draft changes remain private until you publish again.
          </p>
          <button
            className="primary"
            disabled={publishing}
            onClick={() => void doPublish()}
          >
            {publishing ? "Publishing…" : "Publish website"}
          </button>
        </Modal>
      )}
      {dialog === "published" && (
        <Modal title="Website published" onClose={() => setDialog("")}>
          <p>Your website is now available.</p>
          <a
            className="button primary"
            href={`/s/${site.slug}`}
            target="_blank"
            rel="noreferrer"
          >
            Open website <Globe2 size={16} />
          </a>
        </Modal>
      )}
      {dialog === "settings" && (
        <Modal title="Website settings" onClose={() => setDialog("")}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              try {
                await settings({
                  id: site._id,
                  name: field(f, "name"),
                  description: field(f, "description"),
                });
                setDialog("");
              } catch (err) {
                setError(errorText(err));
              }
            }}
          >
            <label>
              Website name
              <input
                name="name"
                defaultValue={site.name}
                required
                maxLength={200}
              />
            </label>
            <label>
              SEO description
              <textarea
                name="description"
                defaultValue={site.description}
                maxLength={300}
                rows={3}
              />
            </label>
            <p className="muted">Development address: /s/{site.slug}</p>
            <button className="primary">Save settings</button>
            {site.publishedAt && (
              <button
                type="button"
                className="danger"
                onClick={async () => {
                  if (confirm("Take this website offline?")) {
                    await unpublish({ id: site._id });
                    setDialog("");
                  }
                }}
              >
                Unpublish website
              </button>
            )}
          </form>
        </Modal>
      )}
      {dialog === "import" && (
        <Modal title="Import content" onClose={() => setDialog("")}>
          <p>
            Import an editable Monz/GrapesJS project, or sanitized HTML into the
            current page. Save a restore point before replacing your project.
          </p>
          <label className="button">
            <Upload size={16} />
            Import project JSON
            <input
              type="file"
              accept=".json"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  if (f.size > 400000) throw new Error("File exceeds 400 KB.");
                  const data = cleanProject(JSON.parse(await f.text())) as {
                    pages: unknown[];
                  };
                  if (!Array.isArray(data.pages) || data.pages.length > 50)
                    throw new Error("Invalid project.");
                  await saveNow("Before import");
                  edRef.current?.loadProjectData(data);
                  await saveNow("Imported project");
                  setDialog("");
                } catch (err) {
                  setError(errorText(err));
                }
              }}
            />
          </label>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const html = field(new FormData(e.currentTarget), "html");
              edRef.current?.addComponents(
                DOMPurify.sanitize(html, {
                  FORBID_TAGS: ["script", "iframe", "object", "embed"],
                }),
              );
              setDialog("");
            }}
          >
            <label>
              HTML
              <textarea name="html" rows={7} required maxLength={100000} />
            </label>
            <button>Insert HTML</button>
          </form>
        </Modal>
      )}
    </div>
  );
}


