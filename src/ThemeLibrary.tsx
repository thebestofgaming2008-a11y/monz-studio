import { useEffect, useState, useRef, useMemo } from "react";
import { Modal } from "./ui";
import { documentHtml } from "./export";
import {
  themes as legacyThemes,
  pageNames,
  type Theme,
} from "./themes";
import {
  allThemePageCount,
  createPagesForTheme,
  isStorefrontTheme,
  storefrontPageNames,
  storefrontThemes,
  type StorefrontPageType,
} from "./storefront/storefrontThemes";
import { emptySession, type PreviewSession } from "./storefront/commerce";
import { mountPreviewCommerce } from "./storefront/previewRuntime";
import "./themes-ui.css";

export function ThemeLibrary({
  onClose,
  onApply,
  busy,
  error,
}: {
  onClose: () => void;
  onApply: (theme: Theme) => void;
  busy: boolean;
  error: string;
}) {
  const [selected, setSelected] = useState<Theme | null>(null);
  const [page, setPage] = useState<StorefrontPageType>("home");
  const [width, setWidth] = useState(1440);
  const frame = useRef<HTMLIFrameElement>(null);
  const previewState = useRef<PreviewSession | null>(null);
  const previewCleanup = useRef<() => void>(() => {});
  const [confirm, setConfirm] = useState(false);
  const themes = [...storefrontThemes, ...legacyThemes];
  const pages = useMemo(
    () =>
      selected
        ? createPagesForTheme(selected, `preview-${selected.id}`, true)
        : [],
    [selected],
  );
  useEffect(() => () => previewCleanup.current(), []);
  useEffect(() => {
    previewCleanup.current();
    previewState.current = null;
  }, [selected?.id]);
  const current = pages.find((p) => p.type === page) || pages[0];
  return (
    <Modal
      title={
        selected ? selected.name + " — theme preview" : "Storefront themes"
      }
      onClose={onClose}
    >
      <div className="theme-library">
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {!selected ? (
          <>
            <p className="theme-lead">
              Eight complete storefront systems, plus four compatible legacy
              themes for existing projects.
            </p>
            <p className="muted">
              Research-informed layouts. New-theme previews use fictional
              products and individually reviewed local assets. No checkout is
              connected.
            </p>
            <div className="theme-grid">
              {themes.map((t) => (
                <article className="theme-tile" key={t.id}>
                  <button
                    className={"theme-cover cover-" + t.id}
                    style={{
                      background: t.settings.colors.pageBg,
                      color: t.settings.colors.textPrimary,
                      fontFamily: t.settings.displayFont,
                    }}
                    onClick={() => {
                      setSelected(t);
                      setPage("home");
                    }}
                    aria-label={"Preview " + t.name}
                  >
                    <span className="cover-brand">{t.name}</span>
                    <span className="cover-composition">
                      <span>
                        {t.headline}
                        <small>Explore the collection →</small>
                      </span>
                      <img
                        src={
                          isStorefrontTheme(t)
                            ? `${t.assetPath}/image-1.jpg`
                            : "/themes/" + t.id + "-0.svg"
                        }
                        alt={`${t.name} theme preview`}
                        width="800"
                        height="900"
                      />
                    </span>
                  </button>
                  <div className="theme-tile-info">
                    <div>
                      <h3>{t.name}</h3>
                      <small>Research-informed</small>
                    </div>
                    <p>{t.description}</p>
                    <p className="muted">{t.storeTypes}</p>
                    <button
                      onClick={() => {
                        setSelected(t);
                        setPage("home");
                      }}
                    >
                      Preview theme →
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <p className="muted">
              New themes use locally hosted, license-tracked fonts and imagery.
              No tracking, fabricated reviews, real inventory, or payment flow.
            </p>
          </>
        ) : (
          <>
            <div className="theme-controls">
              <button
                onClick={() => {
                  setSelected(null);
                  setConfirm(false);
                }}
                disabled={busy}
              >
                ← All themes
              </button>
              <label>
                Page
                <select
                  value={page}
                  onChange={(e) =>
                    setPage(e.target.value as StorefrontPageType)
                  }
                >
                  {pages.map((p) => (
                    <option value={p.type} key={p.id}>
                      {storefrontPageNames[p.type] ||
                        pageNames[p.type as keyof typeof pageNames]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Viewport
                <select
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value))}
                >
                  {[1440, 1024, 768, 390, 320].map((w) => (
                    <option key={w} value={w}>
                      {w}px
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="primary"
                disabled={busy}
                onClick={() => setConfirm(true)}
              >
                Add theme pages
              </button>
            </div>
            <p className="muted">
              {selected.visualDirection} {allThemePageCount(selected)} page
              presets · {isStorefrontTheme(selected) ? "Locally hosted licensed fonts and reviewed CC0 imagery" : "Legacy system fonts and Monz artwork"}.
            </p>
            {confirm && (
              <div className="theme-confirm">
                <strong>Add {selected.name} to this website?</strong>
                <p>
                  This adds {allThemePageCount(selected)} separate pages.
                  Existing pages and content stay
                  unchanged. A restore point is saved first. Your current
                  homepage remains the website’s entry page. Preview product
                  names and prices are replaced by editable prompts; commerce
                  remains disconnected.
                </p>
                <div className="theme-controls">
                  <button
                    disabled={busy}
                    className="primary"
                    onClick={() => onApply(selected)}
                  >
                    {busy
                      ? "Adding pages…"
                      : `Confirm — add ${allThemePageCount(selected)} pages`}
                  </button>
                  <button disabled={busy} onClick={() => setConfirm(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
            <div className="theme-preview-viewport">
              <iframe
                ref={frame}
                title={selected.name + " storefront preview"}
                style={{ width, maxWidth: "none" }}
                sandbox="allow-same-origin"
                srcDoc={documentHtml(
                  current,
                  current.name,
                  "",
                  Object.fromEntries(
                    pages.map((p) => [p.id, `#theme-preview:${p.type}`]),
                  ),
                )}
                onLoad={() => {
                  const doc = frame.current?.contentDocument;
                  previewCleanup.current();
                  if (doc && isStorefrontTheme(selected)) {
                    const state =
                      previewState.current ||
                      emptySession(`theme-library-${selected.id}`, selected.catalog);
                    previewCleanup.current = mountPreviewCommerce(
                      doc,
                      selected.catalog,
                      state,
                      (next) => {
                        previewState.current = next;
                      },
                    );
                  }
                  doc?.addEventListener("click", (e) => {
                    const a = (e.target as Element).closest("a");
                    const href = a?.getAttribute("href");
                    if (href?.startsWith("#theme-preview:")) {
                      e.preventDefault();
                      setPage(href.slice(15) as StorefrontPageType);
                    }
                  });
                  doc?.addEventListener("keydown", (e) => {
                    if (e.key === "Escape") {
                      doc
                        .querySelectorAll("details[open].mt-mobile")
                        .forEach((d) => {
                          d.removeAttribute("open");
                          (d.querySelector("summary") as HTMLElement)?.focus();
                        });
                    }
                  });
                }}
              />
            </div>
            <details className="theme-source">
              <summary>Design notes and evidence</summary>
              <p>{selected.photography}</p>
              <p>
                Research-informed describes the usability references. These
                themes have not undergone participant usability tests or
                conversion experiments.
              </p>
              {selected.evidenceSources.map((url) => (
                <p key={url}>
                  <a href={url} target="_blank" rel="noreferrer">
                    {new URL(url).hostname} —{" "}
                    {new URL(url).pathname.split("/").filter(Boolean).pop()}
                  </a>
                </p>
              ))}
            </details>
          </>
        )}
      </div>
    </Modal>
  );
}
