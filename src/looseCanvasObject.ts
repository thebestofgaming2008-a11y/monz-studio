import type { Editor, Frame } from "grapesjs";

/** One selection/drag surface around a persisted loose frame. The iframe is
 * only an isolated renderer, never a second draggable object. */
export function attachLooseObject(
  editor: Editor,
  frame: Frame,
  wrap: HTMLElement,
) {
  const canvas = editor.Canvas,
    root = canvas.getElement();
  wrap.classList.add("loose-canvas-object");
  const surface = document.createElement("div");
  surface.className = "loose-object-surface";
  surface.tabIndex = 0;
  surface.setAttribute("role", "button");
  const tools = document.createElement("div");
  tools.className = "loose-object-tools";
  const label = document.createElement("span");
  label.className = "loose-object-name";
  let interacting = false;
  let switching = false;
  const node = () => frame.getComponent().components().at(0);
  const interaction = document.createElement("button");
  interaction.textContent = "Interact";
  const setInteraction = (value: boolean) => {
    if (interacting === value) return;
    interacting = value;
    switching = true;
    if (value) editor.getModel().stopDefault();
    else editor.getModel().runDefault();
    wrap.classList.toggle("is-interacting", value);
    interaction.textContent = value ? "Done" : "Interact";
    switching = false;
    if (!value) {select();surface.focus();}
  };
  interaction.onclick = () => setInteraction(!interacting);
  const remove = document.createElement("button");
  remove.textContent = "×";
  remove.title = "Delete canvas object";
  remove.setAttribute("aria-label", "Delete canvas object");
  remove.onclick = () => {
    frame.collection?.remove(frame);
    editor.selectRemove(editor.getSelectedAll());
    editor.trigger("update");
  };
  tools.append(label, interaction, remove);
  wrap.append(surface, tools);
  const resize = document.createElement("button");
  resize.className = "loose-object-resize";
  resize.setAttribute("aria-label", "Resize canvas object");
  surface.append(resize);
  const select = () => {
    const c = node();
    if (c) {
      editor.getModel().setCurrentFrame(frame.view);
      editor.select(c);
    }
  };
  const refresh = () => {
    const c = node(),
      selected = editor.getSelected();
    const active =
      !!c && (selected === c || (!!selected && c.contains(selected)));
    wrap.classList.toggle("is-selected", active);
    surface.setAttribute(
      "aria-label",
      `Move ${c?.getName() || "canvas object"}`,
    );
    label.textContent = c?.getName() || "Object";
    if (!active && !switching) setInteraction(false);
    const selectedLoose = canvas
      .getFrames()
      .some(
        (f) =>
          f.get("monzCanvasObject") &&
          selected &&
          (f.getComponent() === selected ||
            f.getComponent().contains(selected)),
      );
    root.classList.toggle("has-loose-selection", selectedLoose);
  };
  const key = (e: KeyboardEvent) => {
    if (interacting) {
      if (e.key === "Escape") {
        e.preventDefault();
        setInteraction(false);
      }
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      select();
      setInteraction(true);
      return;
    }
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      remove.click();
      return;
    }
    const directions: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    if (directions[e.key]) {
      e.preventDefault();
      e.stopPropagation();
      const [x, y] = directions[e.key],
        step = e.shiftKey ? 10 : 1;
      frame.set({
        x: Number(frame.get("x")) + x * step,
        y: Number(frame.get("y")) + y * step,
      });
      editor.trigger("update");
    }
  };
  surface.addEventListener("keydown", key);
  tools.addEventListener("keydown", key);
  const doc = frame.view?.el.contentDocument;
  const escape = (e: KeyboardEvent) => {
    if (e.key === "Escape" && interacting) {
      e.preventDefault();
      setInteraction(false);
    }
  };
  doc?.addEventListener("keydown", escape, true);
  let finish: (cancel?: boolean) => void = () => {};
  const begin = (e: PointerEvent, sizing = false) => {
    if (e.button !== 0 || root.classList.contains("canvas-pan-mode")) return;
    e.preventDefault();
    e.stopPropagation();
    select();
    surface.focus();
    const initial = {
      x: Number(frame.get("x")),
      y: Number(frame.get("y")),
      width: Number(frame.get("width")),
      height: Number(frame.get("height")),
      monzManualSize: frame.get("monzManualSize"),
    };
    const start = { x: e.clientX, y: e.clientY },
      scale = canvas.getZoom() / 100;
    let moved = false;
    surface.setPointerCapture(e.pointerId);
    const snap = (value: number, size: number, axis: "x" | "y") => {
      const points: number[] = [];
      for (const f of canvas.getFrames()) {
        if (f === frame) continue;
        const pos = Number(f.get(axis)),
          length = Number(f.get(axis === "x" ? "width" : "height"));
        points.push(pos, pos + length / 2, pos + length);
      }
      for (const g of (editor.Pages.getSelected()?.get("monzGuides") || []) as {axis:string;value:number}[])
        if (g.axis === axis) points.push(g.value);
      let result = value,
        distance = 6 / scale;
      for (const p of points)
        for (const edge of [0, size / 2, size]) {
          const d = p - (value + edge);
          if (Math.abs(d) < distance) {
            distance = Math.abs(d);
            result = value + d;
          }
        }
      return Math.round(result);
    };
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - start.x) / scale,
        dy = (ev.clientY - start.y) / scale;
      if (!moved && Math.hypot(dx, dy) * scale < 4) return;
      moved = true;
      editor.UndoManager.skip(() =>
        frame.set(
          sizing
            ? {
                width: Math.max(96, Math.round(initial.width + dx)),
                height: Math.max(48, Math.round(initial.height + dy)),
                monzManualSize: true,
              }
            : {
                x: ev.altKey
                  ? Math.round(initial.x + dx)
                  : snap(initial.x + dx, initial.width, "x"),
                y: ev.altKey
                  ? Math.round(initial.y + dy)
                  : snap(initial.y + dy, initial.height, "y"),
              },
        ),
      );
    };
    finish = (cancel = false) => {
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerup", up);
      surface.removeEventListener("pointercancel", cancelDrag);
      window.removeEventListener("blur", cancelDrag);
      if (surface.hasPointerCapture(e.pointerId))
        surface.releasePointerCapture(e.pointerId);
      if (moved) {
        const final = {
          x: frame.get("x"),
          y: frame.get("y"),
          width: frame.get("width"),
          height: frame.get("height"),
          monzManualSize: frame.get("monzManualSize"),
        };
        editor.UndoManager.skip(() => frame.set(initial));
        if (!cancel) frame.set(final);
        editor.trigger("update");
      }
      finish = () => {};
    };
    const up = () => finish(),
      cancelDrag = () => finish(true);
    surface.addEventListener("pointermove", move);
    surface.addEventListener("pointerup", up);
    surface.addEventListener("pointercancel", cancelDrag);
    window.addEventListener("blur", cancelDrag);
  };
  surface.onpointerdown = (e) => begin(e, e.target === resize);
  surface.ondblclick = () => {
    select();
    setInteraction(true);
  };
  editor.on("component:selected component:deselected update", refresh);
  refresh();
  return () => {
    if (interacting) editor.getModel().runDefault();
    finish(true);
    editor.off("component:selected component:deselected update", refresh);
    doc?.removeEventListener("keydown", escape, true);
    surface.remove();
    tools.remove();
  };
}
