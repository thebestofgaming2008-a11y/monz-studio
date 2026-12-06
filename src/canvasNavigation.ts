import type { Editor } from "grapesjs";

/** One input owner: navigation consumes gestures before the component editor. */
export function installCanvasNavigation(editor: Editor, hand: () => boolean) {
  const canvas = editor.Canvas,
    root = canvas.getElement();
  const documents = new Set<Document>();
  const shield = document.createElement("div");
  shield.className = "canvas-pan-shield";
  root.append(shield);
  let drag: { x: number; y: number; cx: number; cy: number } | null = null;
  let animation = 0,
    pendingX = 0,
    pendingY = 0,
    pendingZoom = 0;
  let anchor = { x: 0, y: 0 };
  const screen = (e: MouseEvent) => {
    const frame = e.view?.frameElement?.getBoundingClientRect();
    const scale = canvas.getZoom() / 100;
    return frame
      ? { x: frame.left + e.clientX * scale, y: frame.top + e.clientY * scale }
      : { x: e.clientX, y: e.clientY };
  };
  const stop = (e: Event) => {
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  const inCanvas = (e: Event) =>
    (e.target as Node)?.ownerDocument !== document ||
    root.contains(e.target as Node);
  const cancelMotion = () => {
    cancelAnimationFrame(animation);
    animation = 0;
    pendingX = pendingY = pendingZoom = 0;
  };
  const tick = () => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const factor = reduced ? 1 : 0.28;
    const dx = pendingX * factor,
      dy = pendingY * factor,
      dz = pendingZoom * factor;
    pendingX -= dx;
    pendingY -= dy;
    pendingZoom -= dz;
    const main = editor.Pages.getSelected()?.getMainFrame();
    const before = main?.view?.el.getBoundingClientRect(),
      oldScale = canvas.getZoom() / 100;
    if (Math.abs(dz) > 0.00001 && before) {
      canvas.setZoom(
        Math.max(10, Math.min(200, canvas.getZoom() * Math.exp(dz))),
      );
      const after = main?.view?.el.getBoundingClientRect();
      if (after) {
        const c = canvas.getCoords(),
          ratio = canvas.getZoom() / 100 / oldScale;
        canvas.setCoords(
          c.x + anchor.x - after.left - (anchor.x - before.left) * ratio,
          c.y + anchor.y - after.top - (anchor.y - before.top) * ratio,
        );
      }
    }
    const c = canvas.getCoords();
    canvas.setCoords(c.x - dx, c.y - dy);
    if (
      Math.abs(pendingX) + Math.abs(pendingY) > 0.1 ||
      Math.abs(pendingZoom) > 0.0001
    )
      animation = requestAnimationFrame(tick);
    else {
      pendingX = pendingY = pendingZoom = 0;
      animation = 0;
    }
  };
  const wheel = (e: WheelEvent) => {
    if (!inCanvas(e)) return;
    stop(e);
    if (drag) return;
    const unit =
      e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? root.clientHeight : 1;
    const bounded = (n: number) => Math.max(-120, Math.min(120, n * unit));
    if (e.ctrlKey || e.metaKey) {
      anchor = screen(e);
      pendingZoom += -bounded(e.deltaY) * 0.0015;
    } else {
      pendingX += bounded(e.shiftKey ? e.deltaY : e.deltaX) * 0.7;
      pendingY += bounded(e.shiftKey ? 0 : e.deltaY) * 0.7;
    }
    if (!animation) animation = requestAnimationFrame(tick);
  };
  const down = (e: PointerEvent) => {
    if (!inCanvas(e) || !(e.button === 1 || (e.button === 0 && hand()))) return;
    stop(e);
    cancelMotion();
    const p = screen(e),
      c = canvas.getCoords();
    drag = { ...p, cx: c.x, cy: c.y };
    root.classList.add("canvas-dragging");
    window.getSelection()?.removeAllRanges();
    try {
      root.setPointerCapture(e.pointerId);
    } catch {
      (e.target as Element).setPointerCapture?.(e.pointerId);
    }
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    stop(e);
    const p = screen(e);
    canvas.setCoords(drag.cx + p.x - drag.x, drag.cy + p.y - drag.y);
  };
  const up = (e?: Event) => {
    if (drag && e) stop(e);
    drag = null;
    root.classList.remove("canvas-dragging");
  };
  const mouse = (e: MouseEvent) => {
    if (inCanvas(e) && (drag || e.button === 1 || hand())) stop(e);
  };
  const bind = () => {
    [
      document,
      ...canvas.getFrames().map((f) => f.view?.el.contentDocument),
    ].forEach((doc) => {
      if (!doc || documents.has(doc)) return;
      documents.add(doc);
      doc.addEventListener("pointerdown", down, true);
      doc.addEventListener("pointermove", move, true);
      doc.addEventListener("pointerup", up, true);
      doc.addEventListener("pointercancel", up, true);
      doc.addEventListener("wheel", wheel, { capture: true, passive: false });
      for (const name of ["mousedown", "click", "dblclick", "auxclick"] as const)
        doc.addEventListener(name, mouse, true);
    });
  };
  bind();
  editor.on("canvas:frame:load:body", bind);
  window.addEventListener("blur", up);
  return () => {
    up();
    cancelMotion();
    shield.remove();
    window.removeEventListener("blur", up);
    editor.off("canvas:frame:load:body", bind);
    documents.forEach((doc) => {
      doc.removeEventListener("pointerdown", down, true);
      doc.removeEventListener("pointermove", move, true);
      doc.removeEventListener("pointerup", up, true);
      doc.removeEventListener("pointercancel", up, true);
      doc.removeEventListener("wheel", wheel, true);
      for (const name of ["mousedown", "click", "dblclick", "auxclick"] as const)
        doc.removeEventListener(name, mouse, true);
    });
  };
}
