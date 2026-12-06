import { useEffect, useState, useRef, useCallback } from "react";
import type { Editor, Frame } from "grapesjs";
import { Grid2X2, Hand, MousePointer2, Scan } from "lucide-react";
import "./designCanvas.css";
import { installCanvasStudio } from "./canvasStudio";
function revealFrameHeader(editor: Editor, frame: Frame) { requestAnimationFrame(()=>{const box=frame.view?.el.parentElement?.getBoundingClientRect();const area=editor.Canvas.getElement().getBoundingClientRect();if(box&&box.top<area.top+64){const c=editor.Canvas.getCoords();editor.Canvas.setCoords(c.x,c.y+area.top+64-box.top);}});}
const formats = [
  { id: "Desktop", label: "Desktop", width: 1200, x: 0 },
  { id: "Tablet", label: "Tablet", width: 820, x: 1280 },
  { id: "Mobile", label: "Phone", width: 390, x: 2180 },
];
export function CanvasTools({
  editor,
  onDevice,
  onPreview,
  onUpload,
  onError,
}: {
  editor: Editor | null;
  onDevice: (id: string) => void;
  onPreview?: (device: string) => void;
  onUpload?: (file: File) => Promise<string | undefined>;
  onError?: (message: string) => void;
}) {
  const callbacks = useRef({onPreview,onUpload,onError});
  useEffect(()=>{callbacks.current={onPreview,onUpload,onError};});
  useEffect(()=>{if(!editor)return;return installCanvasStudio(editor,d=>callbacks.current.onPreview?.(d),f=>callbacks.current.onUpload?.(f)??Promise.resolve(undefined),m=>callbacks.current.onError?.(m));},[editor]);
  const fitTarget = useRef("Desktop");
  const fitAll = useCallback(() => {
    fitTarget.current = "all";
    if (!editor || editor.Canvas.getElement().clientWidth === 0) return;
    const canvas = editor.Canvas;
    canvas.fitViewport({
      gap: 32,
      ignoreHeight: true,
      zoom: Math.min(
        100,
        ((canvas.getElement().clientWidth - 64) / 2570) * 100,
      ),
    });
    requestAnimationFrame(() => {
      const first = canvas.getElement().querySelector(".gjs-frame-wrapper");
      if (!first) return;
      const r = first.getBoundingClientRect(),
        area = canvas.getElement().getBoundingClientRect(),
        c = canvas.getCoords();
      canvas.setCoords(
        c.x + area.left + 32 - r.left,
        c.y + area.top + 72 - r.top,
      );
    });
  }, [editor]);
  const [zoom, setZoom] = useState(100),
    [grid, setGrid] = useState(false),
    [pan, setPan] = useState(false),
    [spacePan, setSpacePan] = useState(false),
    [active, setActive] = useState("Desktop");
  const [measure, setMeasure] = useState("");
  useEffect(() => {
    if (!editor) return;
    const canvas = editor.Canvas;
    let disposed = false;
    let scheduled = 0;
    const build = () => {
      const main = editor.Pages.getSelected()?.getMainFrame();
      if (!main) return;
      editor.UndoManager.skip(() => {
        main.set(
          { width: 1200, height: 900, x: 0, y: 48 },
          { noUndo: true, noCount: true },
        );

        for (const format of formats.slice(1))
          if (
            !canvas.getFrames().find((f) => f.get("monzFormat") === format.id)
          )
            canvas.addFrame(
              {
                refFrame: main,
                monzFormat: format.id,
                skipFromStorage: true,
                width: format.width,
                height: 900,
                x: format.x,
                y: 48,
              },
              { noUndo: true, noCount: true },
            );
      });
      scheduled = requestAnimationFrame(() => {
        if (!disposed)
          canvas.fitViewport({
            gap: 32,
            ignoreHeight: true,
            zoom: Math.min(
              100,
              ((canvas.getElement().clientWidth - 64) / 2570) * 100,
            ),
          });
        requestAnimationFrame(() => {
          const first = canvas.getElement().querySelector(".gjs-frame-wrapper");
          if (!first) return;
          const r = first.getBoundingClientRect(),
            area = canvas.getElement().getBoundingClientRect(),
            c = canvas.getCoords();
          canvas.setCoords(
            c.x + area.left + 32 - r.left,
            c.y + area.top + 72 - r.top,
          );
          if (!window.matchMedia("(max-width:600px)").matches) {
            fitTarget.current = "Desktop";
            canvas.fitViewport({ frame: main, gap: 48, ignoreHeight: true, zoom: z => Math.min(z, 100) });
            revealFrameHeader(editor,main);
          }
          if (
            window.matchMedia("(max-width:600px)").matches &&
            canvas.getElement().clientWidth > 0
          ) {
            const phone = canvas.getFrames().find(f=>f.get('monzFormat')==='Mobile');
            if (phone) {
              editor.getModel().setCurrentFrame(phone.view);
              editor.setDevice("Mobile");
              fitTarget.current = "Mobile";
              canvas.fitViewport({
                frame: phone,
                gap: 16,
                ignoreHeight: true,
                zoom: (z) => Math.min(z, 100),
              });
              revealFrameHeader(editor,phone);
              setActive("Mobile");
              onDevice("Mobile");
            }
          }
        });
      });
    };
    const updateZoom = () => {
      setZoom(Math.round(canvas.getZoom()));
      canvas
        .getElement()
        .style.setProperty("--canvas-scale", String(canvas.getZoom() / 100));
    };
    const decorate = () => {
      for (const frame of canvas.getFrames()) {
        if(frame.get('monzCanvasObject'))continue;
        const i = formats.findIndex(f=>f.id===(frame.get('monzFormat')||'Desktop'));
        const el = frame.view?.el;
        if (!el) continue;
        el.title = `${formats[i]?.label || "Page"} design frame`;
        const parent = el.closest<HTMLElement>(".gjs-frame-wrapper");
        if (parent) {
          parent.dataset.formatLabel = `${formats[i]?.label || "Page"} · ${formats[i]?.width || frame.width}`;
          parent.classList.add("design-frame");
        }
        const doc = el.contentDocument;
        if (!doc || doc.getElementById("monz-design-guides")) continue;
        const style = doc.createElement("style");
        style.id = "monz-design-guides";
        style.textContent =
          'html[data-design-grid="true"]::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:2147483640;background-image:linear-gradient(to right,#3aa9ff18 1px,transparent 1px),linear-gradient(to bottom,#3aa9ff18 1px,transparent 1px);background-size:8px 8px}';
        doc.head.append(style);
        doc.addEventListener("pointerdown", () => {
          const format = formats[i];
          if (!format) return;
          editor.getModel().setCurrentFrame(frame.view);
          editor.setDevice(format.id);
          setActive(format.id);
          onDevice(format.id);
        });
      }
    };
    let observed: HTMLElement | undefined;
    const dimensions = new ResizeObserver(() => measured());
    const measured = () => {
      const selected = editor.getSelected();
      const el = selected?.getEl();
      if (observed !== el) {
        dimensions.disconnect();
        observed = el;
        if (el) dimensions.observe(el);
      }
      if (!el) {
        setMeasure("");
        return;
      }
      const r = el.getBoundingClientRect();
      const css = el.ownerDocument.defaultView?.getComputedStyle(el);
      setMeasure(
        `${Math.round(r.width)} × ${Math.round(r.height)} · padding ${css?.padding || "0px"}`,
      );
    };
    const observer = new MutationObserver(decorate);
    observer.observe(canvas.getElement(), { childList: true, subtree: true });
    build();
    decorate();
    editor.on("page:select", build);
    editor.on("canvas:frame:load:body", decorate);
    editor.on("canvas:zoom", updateZoom);
    editor.on(
      "component:selected component:update component:deselected",
      measured,
    );
    return () => {
      observer.disconnect();
      dimensions.disconnect();
      disposed = true;
      cancelAnimationFrame(scheduled);
      editor.off("page:select", build);
      editor.off("canvas:frame:load:body", decorate);
      editor.off("canvas:zoom", updateZoom);
      editor.off(
        "component:selected component:update component:deselected",
        measured,
      );
    };
  }, [editor, onDevice]);
  useEffect(() => {
    if (!editor) return;
    let previousWidth = editor.Canvas.getElement().clientWidth;
    const resize = new ResizeObserver(() => {
      const width = editor.Canvas.getElement().clientWidth;
      if (width > 0) {
        editor.Canvas.refresh();
        if (previousWidth > 0 && width !== previousWidth) {
          const frame = editor.Canvas.getFrames().find(f=>!f.get('monzCanvasObject')&&(f.get('monzFormat')||'Desktop')===fitTarget.current);
          if (frame)
            editor.Canvas.fitViewport({
              frame,
              gap: 16,
              ignoreHeight: true,
              zoom: (z) => Math.min(z, 100),
            });
          else fitAll();
        }
        previousWidth = width;
      }
    });
    resize.observe(editor.Canvas.getElement());
    return () => resize.disconnect();
  }, [editor, fitAll]);
  useEffect(() => {
    if (!editor) return;
    const apply = () =>
      editor.Canvas.getFrames().forEach((f) => {
        const html = f.view?.el.contentDocument?.documentElement;
        if (html) html.dataset.designGrid = String(grid);
      });
    apply();
    editor.on("canvas:frame:load:body", apply);
    return () => {
      editor.off("canvas:frame:load:body", apply);
    };
  }, [editor, grid]);
  useEffect(() => {
    if (!editor) return;
    const canvas = editor.Canvas;
    const documents = new Set<Document>();
    canvas.getElement().tabIndex = 0;
    canvas.getElement().setAttribute("aria-label", "Design canvas. Hold Space to pan; Shift+1 fits all frames.");
    const typing = (e: KeyboardEvent) => (e.target as HTMLElement)?.closest?.('input,textarea,select,button,summary,a,[contenteditable="true"]');
    const down = (e: KeyboardEvent) => {
      if (typing(e)) return;
      if (e.code === "Space") { e.preventDefault(); setSpacePan(true); }
      if (e.key === "Escape") setPan(false);
      if (e.shiftKey && e.key === "1") { e.preventDefault(); fitAll(); }
    };
    const up = (e: KeyboardEvent) => { if (e.code === "Space") setSpacePan(false); };
    const reset = () => setSpacePan(false);
    let zoomFrame=0;
    const zoomAt=(e:WheelEvent)=>{
      const source=e.view?.frameElement?.getBoundingClientRect();const currentScale=canvas.getZoom()/100;
      const x=source?source.left+e.clientX*currentScale:e.clientX,y=source?source.top+e.clientY*currentScale:e.clientY;
      const main=editor.Pages.getSelected()?.getMainFrame();const before=main?.view?.el.getBoundingClientRect();
      if(!before)return;
      const local={x:(x-before.left)/currentScale,y:(y-before.top)/currentScale};
      canvas.setZoom(Math.max(10,Math.min(200,canvas.getZoom()*Math.exp(-e.deltaY*.006))));
      cancelAnimationFrame(zoomFrame);zoomFrame=requestAnimationFrame(()=>{const after=main?.view?.el.getBoundingClientRect();if(!after)return;const pos=canvas.getCoords(),scale=canvas.getZoom()/100;canvas.setCoords(pos.x+x-after.left-local.x*scale,pos.y+y-after.top-local.y*scale);});
    };
    const zoomWheel = (e: WheelEvent) => {
      e.preventDefault();
      if(!e.ctrlKey && !e.metaKey){const c=canvas.getCoords();canvas.setCoords(c.x-(e.shiftKey?e.deltaY:e.deltaX),c.y-(e.shiftKey?0:e.deltaY));return;}
      zoomAt(e);
    };
    const bind = () => {
      [document, ...canvas.getFrames().map(f=>f.view?.el.contentDocument)].forEach(doc=>{
        if (!doc || documents.has(doc)) return;
        documents.add(doc); doc.addEventListener("keydown", down); doc.addEventListener("keyup", up);
        if (doc !== document) doc.addEventListener("wheel", zoomWheel, {passive:false});
      });
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        zoomAt(e);
      } else {
        const c = canvas.getCoords();
        canvas.setCoords(c.x - (e.shiftKey ? e.deltaY : e.deltaX), c.y - (e.shiftKey ? 0 : e.deltaY));
      }
    };
    bind(); editor.on("canvas:frame:load:body", bind);
    canvas.getElement().addEventListener("wheel", wheel, {passive:false});
    window.addEventListener("blur", reset);
    return () => {
      documents.forEach(doc=>{doc.removeEventListener("keydown",down);doc.removeEventListener("keyup",up);doc.removeEventListener("wheel",zoomWheel);});
      editor.off("canvas:frame:load:body",bind);
      canvas.getElement().removeEventListener("wheel",wheel);
      window.removeEventListener("blur",reset);
      cancelAnimationFrame(zoomFrame);
    };
  }, [editor, fitAll]);
  useEffect(() => {
    if (!editor) return;
    const el = editor.Canvas.getElement();
    el.classList.toggle("canvas-pan-mode", pan || spacePan);
    if (!pan && !spacePan) return;
    let start: { x: number; y: number; cx: number; cy: number } | null = null;
    const down = (e: PointerEvent) => {
      const c = editor.Canvas.getCoords();
      start = { x: e.clientX, y: e.clientY, cx: c.x, cy: c.y };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (start)
        editor.Canvas.setCoords(
          start.cx + e.clientX - start.x,
          start.cy + e.clientY - start.y,
        );
    };
    const up = () => {
      start = null;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.classList.remove("canvas-pan-mode");
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [editor, pan, spacePan]);
  const focus = (id: string) => {
    fitTarget.current = id;
    if (!editor) return;
    const frame = editor.Canvas.getFrames().find(f=>!f.get('monzCanvasObject')&&(f.get('monzFormat')||'Desktop')===id);
    if (!frame) return;
    editor.getModel().setCurrentFrame(frame.view);
    editor.setDevice(id);
    editor.Canvas.fitViewport({
      frame,
      gap: 32,
      ignoreHeight: true,
      zoom: (z) => Math.min(z, 100),
    });
    revealFrameHeader(editor,frame);
    setActive(id);
    onDevice(id);
  };
  return (
    <div className="design-canvas-tools">
      <div className="frame-switch" aria-label="Responsive frames">
        {formats.map((f) => (
          <button
            key={f.id}
            aria-pressed={active === f.id}
            onClick={() => focus(f.id)}
          >
            {f.label}
            <span>{f.width}</span>
          </button>
        ))}
      </div>
      <div className="canvas-view-tools">
        <button
          title={pan ? "Select elements" : "Pan canvas · hold Space"}
          aria-label={pan ? "Select elements" : "Pan canvas"}
          aria-pressed={pan}
          onClick={() => setPan(!pan)}
        >
          {pan ? <Hand size={14} /> : <MousePointer2 size={14} />}
        </button>
        <button
          aria-label="Spacing grid"
          aria-pressed={grid}
          title="8 px spacing grid"
          onClick={() => setGrid(!grid)}
        >
          <Grid2X2 size={14} />
        </button>
        <select
          aria-label="Canvas zoom"
          value={zoom}
          onChange={(e) => editor?.Canvas.setZoom(Number(e.target.value))}
        >
          {Array.from(new Set([10, 25, 50, 75, 100, 150, zoom]))
            .sort((a, b) => a - b)
            .map((n) => (
              <option key={n} value={n}>
                {n}%
              </option>
            ))}
        </select>
        <button
          aria-label="Fit all frames"
          title="Fit all frames"
          onClick={fitAll}
        >
          <Scan size={14} />
        </button>
      </div>
      {measure && <span className="canvas-measure">{measure}</span>}
    </div>
  );
}
