import { useEffect, useRef, useState } from "react";
import { Modal } from "./ui";
import { documentHtml, type ExportPage } from "./export";
import {
  restoreSession,
  sessionScope,
  type PreviewCatalog,
  type PreviewSession,
} from "./storefront/commerce";
import { mountPreviewCommerce } from "./storefront/previewRuntime";
import { mountContentDocument } from "./contentBlocks";

export function SitePreview({
  pages,
  initialId,
  description,
  onClose,
  catalog,
  previewScope = "theme-library",
}: {
  pages: ExportPage[];
  initialId: string;
  description: string;
  onClose: () => void;
  catalog?: PreviewCatalog;
  previewScope?: string;
}) {
  const [id, setId] = useState(initialId),
    [width, setWidth] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const cleanup = useRef<() => void>(() => {});
  const sessions = useRef(new Map<string, PreviewSession>());
  useEffect(() => () => cleanup.current(), []);
  const page = pages.find((p) => p.id === id) || pages[0];
  return (
    <Modal title="Website preview" onClose={onClose}>
      <div className="theme-library">
        {catalog && (
          <p role="note">
            Interactive preview · fictional products and prices. Checkout is
            unavailable.
          </p>
        )}
        <div className="theme-controls">
          <label>
            Preview page
            <select value={page.id} onChange={(e) => setId(e.target.value)}>
              {pages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Preview width
            <select
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
            >
              <option value={0}>Fit window</option>
              {[1440, 1024, 768, 390, 320].map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="theme-preview-viewport">
          <iframe
            ref={frame}
            title="Website page preview"
            style={{ width: width || "100%", maxWidth: width ? "none" : "100%" }}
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
              const disposeBlocks=doc ? mountContentDocument(doc) : ()=>{};
              cleanup.current=disposeBlocks;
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
                cleanup.current=()=>{disposeCommerce();disposeBlocks();};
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
                  doc
                    .querySelectorAll("details.mt-mobile[open]")
                    .forEach((d) => {
                      d.removeAttribute("open");
                      (d.querySelector("summary") as HTMLElement)?.focus();
                    });
              });
            }}
          />
        </div>
      </div>
    </Modal>
  );
}
