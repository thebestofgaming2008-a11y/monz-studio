import inventory from "../vendor/bencho/inventory.json";
import type {
  Editor,
  Frame,
  ComponentDragEventProps,
  Component,
} from "grapesjs";

export type CanvasGuide = { id: string; axis: "x" | "y"; value: number };
export function canvasPoint(editor: Editor, x: number, y: number) {
  const c = editor.Canvas,
    r = c.getElement().getBoundingClientRect(),
    pos = c.getCoords(),
    scale = c.getZoom() / 100;
  // Derive coordinates from the rendered main frame, including GrapesJS' zoom origin.
  const main = editor.Pages.getSelected()?.getMainFrame();
  const box = main?.view?.el.parentElement?.getBoundingClientRect();
  return box && main
    ? {
        x: (x - box.left) / scale + Number(main.get("x")),
        y: (y - box.top) / scale + Number(main.get("y")),
      }
    : { x: (x - r.left - pos.x) / scale, y: (y - r.top - pos.y) / scale };
}
export function addCanvasObject(
  editor: Editor,
  component: object,
  x = -400,
  y = 48,
) {
  const frame = editor.Canvas.addFrame({
    id: crypto.randomUUID(),
    monzCanvasObject: true,

    x,
    y,
    width: 320,
    height: 240,
    component: {
      type: "wrapper",
      style: { background: "transparent", padding: "0", margin: "0" },
      components: [component],
    },
  });
  editor.trigger("update");
  return frame;
}
export function installCanvasStudio(
  editor: Editor,
  preview: (device: string) => void,
  upload: (file: File) => Promise<string | undefined>,
  report: (message: string) => void,
) {
  const canvas = editor.Canvas;
  const root = canvas.getElement();
  const disposers: (() => void)[] = [];
  const docs = new WeakSet<Document>();
  const wrappers = new WeakSet<Element>();
  let raf = 0;
  let disposed = false;
  let lastCanvasPoint = { x: -400, y: 48 };
  let pointer: { x: number; y: number } | null = null;
  const trackPointer = (e: PointerEvent) => {
    pointer = { x: e.clientX, y: e.clientY };
  };
  document.addEventListener("pointermove", trackPointer);
  disposers.push(() =>
    document.removeEventListener("pointermove", trackPointer),
  );
  const moveOutside = (data: ComponentDragEventProps) => {
    if (!pointer) return;
    const source = canvas
      .getFrames()
      .find(
        (f) =>
          f.view?.el.contentDocument === data.target.getEl()?.ownerDocument,
      );
    if (!source || source.get("monzCanvasObject")) return;
    const inside = canvas.getFrames().some((f) => {
      if (f.get("monzCanvasObject")) return false;
      const r = f.view?.el.getBoundingClientRect();
      return (
        r &&
        pointer!.x >= r.left &&
        pointer!.x <= r.right &&
        pointer!.y >= r.top &&
        pointer!.y <= r.bottom
      );
    });
    const area = root.getBoundingClientRect();
    if (
      inside ||
      pointer.x < area.left ||
      pointer.x > area.right ||
      pointer.y < area.top ||
      pointer.y > area.bottom
    )
      return;
    const point = canvasPoint(editor, pointer.x, pointer.y),
      box = data.target.getEl()?.getBoundingClientRect();
    const frame = canvas.addFrame({
      id: crypto.randomUUID(),
      monzCanvasObject: true,
      x: point.x,
      y: point.y,
      width: Math.max(120, box?.width || 320),
      height: Math.max(80, box?.height || 120),
      component: {
        type: "wrapper",
        style: { background: "transparent", padding: "0", margin: "0" },
        components: [],
      },
    });
    data.target.move(frame.getComponent());
    data.target.addStyle({
      position: "relative",
      left: "0",
      top: "0",
      width: "100%",
      height: "auto",
    });
    editor.trigger("update");
    schedule();
  };
  editor.on("dmode:end", moveOutside);
  disposers.push(() => editor.off("dmode:end", moveOutside));
  editor.setDragMode("absolute");
  const measurements = document.createElement("div");
  measurements.className = "canvas-distance-guides";
  root.append(measurements);
  const measureDrag = (data: ComponentDragEventProps) => {
    const el = data.target.getEl();
    if (!el?.parentElement) return;
    const a = data.command.getElementPos(el),
      p = data.command.getElementPos(el.parentElement),
      scale = canvas.getZoom() / 100;
    measurements.replaceChildren();
    for (const axis of ["x", "y"] as const) {
      const line = document.createElement("div");
      line.className = `canvas-distance-${axis}`;
      const dx = a.left - p.left,
        dy = a.top - p.top;
      line.style.left = `${axis === "x" ? Math.min(a.left, p.left) : a.left - 12}px`;
      line.style.top = `${axis === "y" ? Math.min(a.top, p.top) : a.top - 12}px`;
      line.style[axis === "x" ? "width" : "height"] =
        `${Math.abs(axis === "x" ? dx : dy)}px`;
      const label = document.createElement("span");
      label.textContent = String(
        Math.round(Math.abs(axis === "x" ? dx : dy) / scale),
      );
      line.append(label);
      measurements.append(line);
    }
  };
  const clearMeasurements = () => measurements.replaceChildren();
  editor.on("dmode:move", measureDrag);
  editor.on("dmode:end", clearMeasurements);
  disposers.push(() => {
    editor.off("dmode:move", measureDrag);
    editor.off("dmode:end", clearMeasurements);
    measurements.remove();
  });
  const enableResize = (component: Component) => {
    if (!component.is("wrapper"))
      component.set("resizable", true, { silent: true });
  };
  const snapGuides = (data: ComponentDragEventProps) => {
    const command = data.command,
      el = data.target.getEl();
    if (!el) return;
    const frame = canvas
      .getFrames()
      .find((f) => f.view?.el.contentDocument === el.ownerDocument);
    if (!frame) return;
    const origin = command.getElementPos(el.ownerDocument.body),
      scale = canvas.getZoom() / 100;
    for (const g of guides()) {
      const base = data.guidesStatic.find(
        (v) => v.type === (g.axis === "x" ? "l" : "t"),
      );
      if (!base) continue;
      const value =
        (g.axis === "x" ? origin.left : origin.top) +
        (g.value - Number(frame.get(g.axis))) * scale;
      const extra = {
        ...base,
        [g.axis]: value,
        originRect: {
          ...base.originRect,
          [g.axis === "x" ? "left" : "top"]: value,
        },
        componentElRect: {
          ...base.componentElRect,
          [g.axis === "x" ? "left" : "top"]: value,
        },
      };
      command.guidesStatic?.push(extra);
      if (command.dragger?.guidesStatic !== command.guidesStatic)
        command.dragger?.guidesStatic.push(extra);
    }
  };
  editor.on("component:selected", enableResize);
  editor.on("dmode:start", snapGuides);
  disposers.push(() => {
    editor.off("component:selected", enableResize);
    editor.off("dmode:start", snapGuides);
  });
  const guideLayer = document.createElement("div");
  guideLayer.className = "canvas-guides";
  root.append(guideLayer);
  const top = document.createElement("div"),
    left = document.createElement("div");
  top.className = "canvas-ruler canvas-ruler-top";
  left.className = "canvas-ruler canvas-ruler-left";
  top.title = "Drag down to add a horizontal guide";
  left.title = "Drag right to add a vertical guide";
  top.setAttribute("aria-label", top.title);
  left.setAttribute("aria-label", left.title);
  root.append(top, left);
  const guides = () =>
    (editor.Pages.getSelected()?.get("monzGuides") || []) as CanvasGuide[];
  const saveGuides = (list: CanvasGuide[]) => {
    editor.Pages.getSelected()?.set("monzGuides", list);
    editor.trigger("update");
    paint();
  };
  const paint = () => {
    const main = editor.Pages.getSelected()?.getMainFrame(),
      box = main?.view?.el.parentElement?.getBoundingClientRect();
    if (!main || !box) return;
    const rect = root.getBoundingClientRect(),
      scale = canvas.getZoom() / 100,
      origin = {
        x: box.left - rect.left - Number(main.get("x")) * scale,
        y: box.top - rect.top - Number(main.get("y")) * scale,
      };
    guideLayer.replaceChildren();
    for (const g of guides()) {
      const line = document.createElement("button");
      line.className = `canvas-guide canvas-guide-${g.axis}`;
      line.style[g.axis === "x" ? "left" : "top"] =
        `${origin[g.axis] + g.value * scale}px`;
      line.title = `${g.axis.toUpperCase()} ${Math.round(g.value)} · drag to move; double-click or Delete to remove`;
      line.setAttribute("aria-label", line.title);
      line.ondblclick = () => saveGuides(guides().filter((v) => v.id !== g.id));
      line.onkeydown = (e) => {
        if (e.key === "Delete" || e.key === "Backspace") {
          e.preventDefault();
          saveGuides(guides().filter((v) => v.id !== g.id));
        }
      };
      line.onpointerdown = (e) => dragGuide(e, g.axis, g.id);
      guideLayer.append(line);
    }
    for (const [el, axis] of [
      [top, "x"],
      [left, "y"],
    ] as const) {
      el.replaceChildren();
      const extent = axis === "x" ? rect.width : rect.height;
      const step = scale < 0.4 ? 200 : 100;
      const first = Math.floor(-origin[axis] / scale / step) * step;
      for (
        let value = first;
        origin[axis] + value * scale < extent;
        value += step
      ) {
        const tick = document.createElement("span");
        tick.textContent = String(value);
        tick.style[axis === "x" ? "left" : "top"] =
          `${origin[axis] + value * scale}px`;
        el.append(tick);
      }
    }
  };
  function dragGuide(
    e: PointerEvent,
    axis: "x" | "y",
    id: string = crypto.randomUUID(),
  ) {
    e.preventDefault();
    e.stopPropagation();
    root.setPointerCapture(e.pointerId);
    const initial = guides().map((g) => ({ ...g }));
    const move = (event: PointerEvent) => {
      const point = canvasPoint(editor, event.clientX, event.clientY);
      const list = guides().filter((g) => g.id !== id);
      list.push({ id, axis, value: Math.round(point[axis]) });
      editor.Pages.getSelected()?.set("monzGuides", list, { silent: true });
      paint();
    };
    const up = () => {
      if (root.hasPointerCapture(e.pointerId))
        root.releasePointerCapture(e.pointerId);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
      const final = guides();
      editor.Pages.getSelected()?.set("monzGuides", initial, { silent: true });
      saveGuides(final);
    };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up, { once: true });
    disposers.push(() => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
    });
  }
  top.onpointerdown = (e) => dragGuide(e, "y");
  left.onpointerdown = (e) => dragGuide(e, "x");
  const importData = async (
    data: DataTransfer | null,
    frame: Frame | undefined,
    x: number,
    y: number,
  ) => {
    if (!data) return;
    const images = Array.from(data.files).filter((f) =>
      /^image\/(png|jpeg|webp|gif)$/.test(f.type),
    );
    const text = data.getData("text/plain");
    const imageUrl = data.getData("application/monz-image");
    const library = data.getData("application/monz-library");
    // Library drags originate in On canvas. A frame underneath the pointer
    // must not change the destination to the shared page tree.
    if (library && frame) {
      x += Number(frame.get("x") || 0);
      y += Number(frame.get("y") || 0);
      frame = undefined;
    }
    const insert = (component: object) => {
      if (frame) {
        editor.getModel().setCurrentFrame(frame.view);
        editor.setDevice(frame.get("monzFormat") || "Desktop");
        const target = frame.getComponent();
        const node = target.append(component)[0];
        if (node) {
          node.addStyle({
            position: "absolute",
            left: `${Math.round(x)}px`,
            top: `${Math.round(y)}px`,
          });
          editor.select(node);
        }
      } else {
        const loose = addCanvasObject(editor, component, x, y);
        editor.select(loose.getComponent().components().at(0));
      }
      editor.trigger("update");
    };
    try {
      if (library) {
        const item = JSON.parse(library);
        if (item.kind === "content") {
          const block = inventory.blocks.find((b) => b.id === item.id);
          if (!block) return;
          insert({
            type: "monz-content-block",
            name: block.name,
            attributes: {
              "data-content-block": block.id,
              "data-block-version": "1",
              "data-block-instance": crypto.randomUUID(),
              "data-block-props": "{}",
            },
            components: [],
          });
        } else if (item.kind === "native") {
          const block = editor.Blocks.get(item.id);
          if (!block) return;
          const value = block.getContent(),
            content = typeof value === "function" ? value() : value;
          if (content) insert(content as object);
        } else return;
        document.body.classList.remove("canvas-library-dragging");
        editor.trigger("monz:library-inserted");
        return;
      }
      if (imageUrl && /^https?:\/\//.test(imageUrl)) {
        insert({
          type: "image",
          attributes: { src: imageUrl, alt: "" },
          style: { width: "280px", height: "auto" },
        });
        return;
      }
      if (data.files.length && !images.length) {
        report("Use PNG, JPEG, WebP or GIF images.");
        return;
      }
      for (const file of images) {
        const url = await upload(file);
        if (url)
          insert({
            type: "image",
            attributes: { src: url, alt: file.name.replace(/\.[^.]+$/, "") },
            style: { width: "280px", height: "auto" },
          });
      }
      if (!images.length && text.trim())
        insert({
          type: "text",
          tagName: "p",
          components: [{ type: "textnode", content: text }],
          style: {
            fontSize: "24px",
            color: frame ? "#252525" : "#e6e6e6",
            width: "280px",
            margin: "0",
          },
        });
    } catch (error) {
      report(
        error instanceof Error ? error.message : "Could not insert this file.",
      );
    }
  };
  const sync = () => {
    if (disposed) return;
    for (const frame of canvas.getFrames()) {
      const doc = frame.view?.el.contentDocument,
        wrap = frame.view?.el.parentElement;
      if (!doc || !wrap) continue;
      doc.documentElement.style.overflow = "hidden";
      if (frame.get("monzCanvasObject")) {
        doc.body.style.background = "transparent";
        doc.documentElement.style.background = "transparent";
        frame.view!.el.style.background = "transparent";
      }
      if (!wrappers.has(wrap)) {
        wrappers.add(wrap);
        const bar = document.createElement("div");
        bar.className = "canvas-frame-bar";
        const loose = frame.get("monzCanvasObject");
        const device = frame.get("monzFormat") || "Desktop";
        const label = document.createElement("span");
        label.textContent = loose
          ? "Canvas object"
          : `${device === "Mobile" ? "Phone" : device} · ${frame.get("width")}`;
        bar.append(label);
        if (!loose) {
          const play = document.createElement("button");
          play.textContent = "▷";
          play.title = `Preview ${device === "Mobile" ? "Phone" : device}`;
          play.setAttribute("aria-label", play.title);
          play.onclick = () => preview(device);
          bar.append(play);
        } else {
          bar.title = "Drag to move canvas object";
          bar.onpointerdown = (e) => {
            if ((e.target as HTMLElement).closest("button")) return;
            e.preventDefault();
            root.setPointerCapture(e.pointerId);
            const start = {
              x: e.clientX,
              y: e.clientY,
              fx: Number(frame.get("x")),
              fy: Number(frame.get("y")),
            };
            const move = (ev: PointerEvent) => {
              frame.set({
                x: Math.round(
                  start.fx + (ev.clientX - start.x) / (canvas.getZoom() / 100),
                ),
                y: Math.round(
                  start.fy + (ev.clientY - start.y) / (canvas.getZoom() / 100),
                ),
              });
            };
            const up = (event?: PointerEvent) => {
              if (root.hasPointerCapture(e.pointerId))
                root.releasePointerCapture(e.pointerId);
              document.removeEventListener("pointermove", move);
              document.removeEventListener("pointerup", up);
              if (event) {
                const destination = canvas.getFrames().find((f) => {
                  if (f.get("monzCanvasObject")) return false;
                  const r = f.view?.el.getBoundingClientRect();
                  return (
                    r &&
                    event.clientX >= r.left &&
                    event.clientX <= r.right &&
                    event.clientY >= r.top &&
                    event.clientY <= r.bottom
                  );
                });
                if (destination) {
                  const r = destination.view!.el.getBoundingClientRect(),
                    scale = canvas.getZoom() / 100;
                  editor.getModel().setCurrentFrame(destination.view);
                  editor.setDevice(destination.get("monzFormat") || "Desktop");
                  const node = frame.getComponent().components().at(0);
                  if (node) {
                    node.move(destination.getComponent());
                    node.addStyle({
                      position: "absolute",
                      left: Math.round((event.clientX - r.left) / scale) + "px",
                      top: Math.round((event.clientY - r.top) / scale) + "px",
                    });
                    editor.select(node);
                  }
                  frame.collection?.remove(frame);
                }
              }
              editor.trigger("update");
            };
            document.addEventListener("pointermove", move);
            document.addEventListener("pointerup", up, { once: true });
            disposers.push(up);
          };
        }
        wrap.append(bar);
      }
      if (!docs.has(doc)) {
        docs.add(doc);
        const track = (e: PointerEvent) => {
          const rect = frame.view?.el.getBoundingClientRect();
          if (rect)
            pointer = {
              x: rect.left + (e.clientX * canvas.getZoom()) / 100,
              y: rect.top + (e.clientY * canvas.getZoom()) / 100,
            };
        };
        doc.addEventListener("pointermove", track);
        disposers.push(() => doc.removeEventListener("pointermove", track));
        const resize = new ResizeObserver(() => schedule());
        if (doc.body) resize.observe(doc.body);
        for (const child of Array.from(doc.body?.children || []))
          resize.observe(child);
        const changes = new MutationObserver(() => schedule());
        changes.observe(doc.body, {
          childList: true,
          subtree: true,
          characterData: true,
        });
        const drag = (e: DragEvent) => {
          if (
            e.dataTransfer?.types.includes("Files") ||
            e.dataTransfer?.types.includes("text/plain") ||
            e.dataTransfer?.types.includes("application/monz-image") ||
            e.dataTransfer?.types.includes("application/monz-library")
          )
            e.preventDefault();
        };
        const drop = (e: DragEvent) => {
          if (
            !e.dataTransfer?.files.length &&
            !e.dataTransfer?.getData("text/plain") &&
            !e.dataTransfer?.getData("application/monz-image") &&
            !e.dataTransfer?.getData("application/monz-library")
          )
            return;
          e.preventDefault();
          e.stopPropagation();
          void importData(
            e.dataTransfer,
            frame,
            e.clientX,
            e.clientY + doc.documentElement.scrollTop,
          );
        };
        // Intercept library gestures before GrapesJS' document-level HTML
        // importer can insert an empty native drop target into the page.
        const libraryDrag = (e: DragEvent) => {
          if (!e.dataTransfer?.types.includes("application/monz-library")) return;
          e.preventDefault();
          e.stopImmediatePropagation();
          if (e.type === "drop") drop(e);
        };
        const view = doc.defaultView;
        for (const type of ["dragenter", "dragover", "drop"])
          view?.addEventListener(type, libraryDrag as EventListener, true);
        disposers.push(() => {
          for (const type of ["dragenter", "dragover", "drop"])
            view?.removeEventListener(type, libraryDrag as EventListener, true);
        });
        let lastPoint = { x: 32, y: 32 };
        const remember = (e: PointerEvent) => {
          lastPoint = {
            x: e.clientX,
            y: e.clientY + doc.documentElement.scrollTop,
          };
        };
        doc.addEventListener("pointerdown", remember);
        disposers.push(() => doc.removeEventListener("pointerdown", remember));
        const paste = (e: ClipboardEvent) => {
          if (
            (e.target as HTMLElement)?.closest(
              'input,textarea,[contenteditable="true"]',
            )
          )
            return;
          e.preventDefault();
          void importData(e.clipboardData, frame, lastPoint.x, lastPoint.y);
        };
        doc.addEventListener("dragover", drag);
        doc.addEventListener("drop", drop, true);
        doc.addEventListener("paste", paste);
        let gesture: {
          distance: number;
          x: number;
          y: number;
          zoom: number;
          cx: number;
          cy: number;
        } | null = null;
        const touchStart = (e: TouchEvent) => {
          if (e.touches.length !== 2) return;
          const [a, b] = Array.from(e.touches),
            coords = canvas.getCoords();
          gesture = {
            distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
            x: (a.clientX + b.clientX) / 2,
            y: (a.clientY + b.clientY) / 2,
            zoom: canvas.getZoom(),
            cx: coords.x,
            cy: coords.y,
          };
        };
        const touchMove = (e: TouchEvent) => {
          if (!gesture || e.touches.length !== 2) return;
          e.preventDefault();
          const [a, b] = Array.from(e.touches),
            distance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
          canvas.setZoom(
            Math.max(
              10,
              Math.min(
                200,
                (gesture.zoom * distance) / Math.max(1, gesture.distance),
              ),
            ),
          );
          canvas.setCoords(
            gesture.cx +
              (((a.clientX + b.clientX) / 2 - gesture.x) * gesture.zoom) / 100,
            gesture.cy +
              (((a.clientY + b.clientY) / 2 - gesture.y) * gesture.zoom) / 100,
          );
        };
        const touchEnd = () => {
          gesture = null;
        };
        doc.addEventListener("touchstart", touchStart, { passive: true });
        doc.addEventListener("touchmove", touchMove, { passive: false });
        doc.addEventListener("touchend", touchEnd);
        doc.addEventListener("touchcancel", touchEnd);
        disposers.push(() => {
          doc.removeEventListener("touchstart", touchStart);
          doc.removeEventListener("touchmove", touchMove);
          doc.removeEventListener("touchend", touchEnd);
          doc.removeEventListener("touchcancel", touchEnd);
        });
        disposers.push(() => {
          resize.disconnect();
          changes.disconnect();
          doc.removeEventListener("dragover", drag);
          doc.removeEventListener("drop", drop, true);
          doc.removeEventListener("paste", paste);
        });
      }
      if (!frame.get("monzCanvasObject")) {
        // Canvas frame height is the entire document, so vh must retain a device viewport basis.
        const freezeVh = (rules: CSSRuleList) => {
          for (const rule of Array.from(rules)) {
            if ("style" in rule) {
              const style = (rule as CSSStyleRule).style;
              for (const key of Array.from(style)) {
                const value = style.getPropertyValue(key);
                if (/\d(?:d|s|l)?vh/.test(value))
                  style.setProperty(
                    key,
                    value.replace(
                      /([\d.]+)(?:d|s|l)?vh/g,
                      (_, n) =>
                        String(
                          Number(n) *
                            (frame.get("monzFormat") === "Mobile" ? 8.44 : 9),
                        ) + "px",
                    ),
                    style.getPropertyPriority(key),
                  );
              }
            }
            if ("cssRules" in rule) freezeVh((rule as CSSMediaRule).cssRules);
          }
        };
        for (const sheet of Array.from(doc.styleSheets)) {
          try {
            freezeVh(sheet.cssRules);
          } catch {
            /* External stylesheets cannot be rewritten. */
          }
        }

        const wrapper =
          doc.querySelector("[data-gjs-type=wrapper]") || doc.body;
        const children = Array.from(
          wrapper?.querySelectorAll("[data-gjs-type]") || [],
        ).filter((el) => !["SCRIPT", "STYLE"].includes(el.tagName));
        const bottom = Math.max(
          360,
          ...children.map(
            (el) =>
              el.getBoundingClientRect().bottom + doc.documentElement.scrollTop,
          ),
        );
        const h = Math.ceil(bottom + 24);
        if (Math.abs(Number(frame.get("height")) - h) > 2)
          editor.UndoManager.skip(() => frame.set("height", h));
      }
    }
    paint();
  };
  function schedule() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(sync);
  }
  const outerDrop = (e: DragEvent) => {
    if (
      !e.dataTransfer?.files.length &&
      !e.dataTransfer?.getData("text/plain") &&
      !e.dataTransfer?.getData("application/monz-image") &&
      !e.dataTransfer?.getData("application/monz-library")
    )
      return;
    e.preventDefault();
    const pt = canvasPoint(editor, e.clientX, e.clientY);
    void importData(e.dataTransfer, undefined, pt.x, pt.y);
  };
  const outerDrag = (e: DragEvent) => {
    if (
      e.dataTransfer?.types.includes("Files") ||
      e.dataTransfer?.types.includes("text/plain") ||
      e.dataTransfer?.types.includes("application/monz-image") ||
      e.dataTransfer?.types.includes("application/monz-library")
    )
      e.preventDefault();
  };
  const outerPaste = (e: ClipboardEvent) => {
    if (!root.contains(document.activeElement)) return;
    if (
      (e.target as HTMLElement)?.closest(
        'input,textarea,[contenteditable="true"]',
      )
    )
      return;
    e.preventDefault();
    void importData(
      e.clipboardData,
      undefined,
      lastCanvasPoint.x,
      lastCanvasPoint.y,
    );
  };
  const rememberCanvas = (e: PointerEvent) => {
    lastCanvasPoint = canvasPoint(editor, e.clientX, e.clientY);
  };
  root.addEventListener("pointerdown", rememberCanvas);
  disposers.push(() => root.removeEventListener("pointerdown", rememberCanvas));
  root.addEventListener("drop", outerDrop);
  root.addEventListener("dragover", outerDrag);
  document.addEventListener("paste", outerPaste);
  editor.on(
    "canvas:frame:load:body page:select component:update component:add component:remove",
    schedule,
  );
  editor.on("canvas:zoom canvas:coords", paint);
  schedule();
  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    disposers.forEach((f) => f());
    root.removeEventListener("drop", outerDrop);
    root.removeEventListener("dragover", outerDrag);
    document.removeEventListener("paste", outerPaste);
    editor.off(
      "canvas:frame:load:body page:select component:update component:add component:remove",
      schedule,
    );
    editor.off("canvas:zoom canvas:coords", paint);
    guideLayer.remove();
    top.remove();
    left.remove();
    root.querySelectorAll(".canvas-frame-bar").forEach((el) => el.remove());
  };
}
