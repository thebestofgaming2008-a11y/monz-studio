import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronRight, ChevronLeft } from "lucide-react";
import "./previewWorkspace.css";
import { documentHtml, type ExportPage } from "./export";
import {
  restoreSession,
  sessionScope,
  type PreviewCatalog,
  type PreviewSession,
} from "./storefront/commerce";
import { mountPreviewCommerce } from "./storefront/previewRuntime";
import { mountContentDocument } from "./contentBlocks";
import { PreviewDock } from "./BuilderControls";

export function SitePreview({
  pages,
  initialId,
  description,
  onClose,
  catalog,
  previewScope = "theme-library",
  initialDevice = "Desktop",
}: {
  pages: ExportPage[];
  initialId: string;
  description: string;
  onClose: () => void;
  catalog?: PreviewCatalog;
  previewScope?: string;
  initialDevice?: string;
}) {
  const [id, setId] = useState(initialId),
    [width, setWidth] = useState(
      initialDevice === "Mobile" ? 390 : initialDevice === "Tablet" ? 820 : 0,
    );
  const [toolsHidden, setToolsHidden] = useState(false);
  useEffect(() => {
    const old = document.body.style.overflow;
    const root = document.getElementById('root');
    const wasInert = root?.inert;
    const previous = document.activeElement as HTMLElement | null;
    if(root) root.inert = true;
    document.querySelector<HTMLButtonElement>('.site-preview-tools button')?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = old;
      if(root) root.inert = wasInert || false;
      previous?.focus();
    };
  }, []);
  const frame = useRef<HTMLIFrameElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState({ width: 0, height: 600 });
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setAvailable({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const scale =
    available.width && width ? Math.min(1, available.width / width) : 1;
  const cleanup = useRef<() => void>(() => {});
  const sessions = useRef(new Map<string, PreviewSession>());
  useEffect(() => () => cleanup.current(), []);
  const page = pages.find((p) => p.id === id) || pages[0];
  return createPortal(
    <div
      className="site-preview-screen"
      role="dialog"
      aria-modal="true"
      aria-label="Website preview"
      onKeyDown={e=>{if(e.key==="Escape")onClose();}}
    >
      {catalog && (
        <p role="note">
          Interactive preview · fictional products and prices. Checkout is
          unavailable.
        </p>
      )}
      <div className="site-preview-viewport" ref={viewport}>
        <iframe
          ref={frame}
          title="Website page preview"
          style={{
            width: width || "100%",
            maxWidth: "none",
            height: available.height / scale,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            marginLeft: width ? Math.max(0, (available.width - width) / 2) : 0,
          }}
          sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
          srcDoc={documentHtml(
            page,
            page.name,
            description,
            Object.fromEntries(
              pages.map((p) => [p.id, `#monz-preview:${p.id}`]),
            ),
            "_self",
            true,
          )}
          onLoad={() => {
            const doc = frame.current?.contentDocument;
            cleanup.current();
            const disposeBlocks = doc ? mountContentDocument(doc) : () => {};
            cleanup.current = disposeBlocks;
            if (doc && catalog) {
              const key = `monz-preview:${sessionScope(previewScope, catalog)}`;
              let stored: string | null = null;
              try {
                stored = sessionStorage.getItem(key);
              } catch {
                /* Session-only fallback when browser storage is unavailable. */
              }
              const state =
                sessions.current.get(key) ||
                restoreSession(stored, previewScope, catalog);
              const disposeCommerce = mountPreviewCommerce(
                doc,
                catalog,
                state,
                (next) => {
                  sessions.current.set(key, next);
                  try {
                    sessionStorage.setItem(key, JSON.stringify(next));
                  } catch {
                    /* In-memory preview remains usable. */
                  }
                },
              );
              cleanup.current = () => {
                disposeCommerce();
                disposeBlocks();
              };
            }
            doc?.addEventListener("click", (e) => {
              const a = (e.target as Element).closest("a");
              const href = a?.getAttribute("href");
              if (href?.startsWith("#monz-preview:")) {
                e.preventDefault();
                setId(href.slice(14));
              }
            });
            doc?.addEventListener("keydown", (e) => {
              if (e.key === "Escape")
                doc.querySelectorAll("details.mt-mobile[open]").forEach((d) => {
                  d.removeAttribute("open");
                  (d.querySelector("summary") as HTMLElement)?.focus();
                });
            });
          }}
        />
      </div>
      <div className={`site-preview-tools ${toolsHidden ? "is-hidden" : ""}`}>
        {!toolsHidden && (
          <PreviewDock
            value={
              width === 390 ? "Mobile" : width === 820 ? "Tablet" : "Desktop"
            }
            onChange={(d) =>
              setWidth(d === "Mobile" ? 390 : d === "Tablet" ? 820 : 0)
            }
            onReturn={onClose}
          />
        )}
        <button
          className="preview-tools-toggle"
          aria-label={
            toolsHidden ? "Show preview controls" : "Hide preview controls"
          }
          aria-expanded={!toolsHidden}
          onClick={() => setToolsHidden(!toolsHidden)}
        >
          {toolsHidden ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>
      </div>
    </div>,
    document.body,
  );
}
