/* eslint-disable react-refresh/only-export-components -- One trusted registry is shared by the editor and exports. */
import {
  Component as ReactComponent,
  createElement,
  lazy,
  Suspense,
  useState,
  useEffect,
  useRef,
  type ComponentType,
  type ReactNode,
} from "react";
import { MotionConfig } from "framer-motion";
import { createRoot } from "react-dom/client";
import type { Editor, Component } from "grapesjs";
import inventory from "../vendor/bencho/inventory.json";
import tokens from "../vendor/bencho/tokens.css?raw";
import { addCanvasObject, canvasPoint } from "./canvasStudio";
import { Modal } from "./ui";
import { BuilderSearch, BuilderToggle } from "./BuilderControls";

const modules = import.meta.glob("../vendor/bencho/blocks/*/*.tsx");
const styles = import.meta.glob("../vendor/bencho/blocks/*/*.css", {
  query: "?raw",
  import: "default",
});
export const contentBlocks = inventory.blocks.map((block) => ({
  ...block,
  visualStyle: "neutral",
}));
const capabilityNotes: Record<string, string> = {
  "bencho-asset-swap":
    "A local exchange interaction with fixed example rates. No wallet, market feed or transaction service is connected.",
  "bencho-huddle":
    "A local call interface. It does not start a call or connect other people.",
  "bencho-voice-note":
    "A recording interaction preview. It does not access the microphone or store audio.",
  "bencho-sound":
    "A silent player interface. No audio files or sound library are bundled.",
  "bencho-generate":
    "Local loading feedback. No generation service is connected.",
  "bencho-one-time-code":
    "Code-entry control. Verification must be connected by the site developer.",
  "bencho-pull":
    "A local chart interaction with example values, not account data.",
  "bencho-stacked-bars": "An editable chart example, not connected analytics.",
  "bencho-context-meter": "A local meter example, not connected usage data.",
  "bencho-signature":
    "A local drawing pad. No signed document or submission is created.",
};
export type ProjectType = "content" | "store";
function scalar(value: unknown) {
  return typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
    ? String(value)
    : "";
}
export function blockFields(id: string) {
  return (contentBlocks.find((b) => b.id === id)?.properties || []).map(
    (row) => {
      const cells = row
        .split("|")
        .slice(1, -1)
        .map((s) => s.trim().replace(/`/g, ""));
      const [name, label, raw, range] = cells;
      const options = Array.from(
        (range || "").matchAll(/"([^"]+)"/g),
        (m) => m[1],
      );
      const numeric = Number.isFinite(Number(raw));
      const bounds = (range || "").match(/(-?[\d.]+)[–-]([\d.]+)/);
      return {
        name,
        label,
        defaultValue: numeric
          ? Number(raw)
          : raw === "true"
            ? true
            : raw === "false"
              ? false
              : raw.replace(/^"|"$/g, ""),
        options,
        numeric,
        min: bounds ? Number(bounds[1]) : undefined,
        max: bounds ? Number(bounds[2]) : undefined,
      };
    },
  );
}
export function readBlockProps(host: HTMLElement) {
  try {
    const raw = JSON.parse(host.getAttribute("data-block-props") || "{}");
    const result: Record<string, unknown> = {};
    for (const f of blockFields(
      host.getAttribute("data-content-block") || "",
    )) {
      const value = raw[f.name];
      if (f.numeric && typeof value === "number" && Number.isFinite(value))
        result[f.name] = Math.max(
          f.min ?? -10000,
          Math.min(f.max ?? 10000, value),
        );
      else if (f.options.includes(value)) result[f.name] = value;
      else if (!f.options.length && typeof value === typeof f.defaultValue)
        result[f.name] = value;
    }
    for (const key of ["_text", "_images", "_links"])
      if (raw[key] && typeof raw[key] === "object")
        result[key] = Object.fromEntries(
          Object.entries(raw[key]).filter(
            ([k, v]) =>
              k.length < 10000 && typeof v === "string" && v.length < 10000,
          ),
        );
    return result;
  } catch {
    return {};
  }
}
const mounted = new WeakMap<HTMLElement, () => void>();
const components = new Map<string, ReturnType<typeof lazy>>();
class BlockBoundary extends ReactComponent<
  { children: ReactNode },
  { error: boolean }
> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <p role="alert" data-block-error>
        This block could not load. Reopen the preview to retry.
      </p>
    ) : (
      this.props.children
    );
  }
}
function componentFor(id: string) {
  if (components.has(id)) return components.get(id)!;
  const entry = contentBlocks.find((b) => b.id === id);
  if (!entry) throw new Error("Unknown content block");
  const component = lazy(async () => {
    const module =
      await modules[
        `../vendor/bencho/blocks/${entry.sourceFolder}/${entry.module}`
      ]();
    return {
      default: (module as Record<string, ComponentType>)[entry.component],
    };
  });
  components.set(id, component);
  return component;
}
export async function mountContentBlock(
  host: HTMLElement,
  id: string,
  props: Record<string, unknown> = {},
) {
  const entry = contentBlocks.find((b) => b.id === id);
  if (!entry) return () => {};
  mounted.get(host)?.();
  let cancelled = false;
  let dispose = () => {
    cancelled = true;
  };
  mounted.set(host, () => dispose());
  const shadow = host.shadowRoot || host.attachShadow({ mode: "open" });
  if (!host.hasAttribute("data-theme"))
    host.setAttribute("data-theme", "light");
  shadow.replaceChildren();
  const style = host.ownerDocument.createElement("style");
  style.textContent =
    tokens.replace(/:root/g, ":host") +
    "\n:host{display:block;color:var(--ink);font-family:var(--font-ui)}*{box-sizing:border-box} .content-stage{min-height:96px;min-width:0;width:100%;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;overflow:hidden;padding:24px} @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}\n" +
    (
      await Promise.all(
        entry.styles.map((name) =>
          styles[`../vendor/bencho/blocks/${entry.sourceFolder}/${name}`](),
        ),
      )
    ).join("\n");
  const stage = host.ownerDocument.createElement("div");
  stage.className = "content-stage";
  const minimumHeight = Number(host.getAttribute("data-block-height"));
  if (minimumHeight > 0)
    stage.style.minHeight = `${Math.max(64, Math.min(1200, minimumHeight))}px`;
  if (cancelled) return () => {};
  shadow.append(style, stage);
  const root = createRoot(stage);
  const { _text = {}, _images = {}, _links = {}, ...componentProps } = props;
  const navigate = (event: Event) => {
    const button = (event.target as Element).closest?.("button,a");
    if (!button) return;
    const name =
      button.getAttribute("aria-label") || button.textContent?.trim() || "";
    const destination = (_links as Record<string, string>)[name];
    if (destination && /^(https?:\/\/|#|\/(?!\/))/.test(destination)) {
      event.preventDefault();
      host.ownerDocument.defaultView?.location.assign(destination);
    }
  };
  stage.addEventListener("click", navigate);
  const applyContent = () => {
    observer.disconnect();
    const walker = host.ownerDocument.createTreeWalker(
      stage,
      NodeFilter.SHOW_TEXT,
    );
    while (walker.nextNode()) {
      const node = walker.currentNode;
      let replacement = node.textContent || "";
      const visited = new Set<string>();
      while (
        !visited.has(replacement) &&
        typeof (_text as Record<string, string>)[replacement] === "string"
      ) {
        visited.add(replacement);
        replacement = (_text as Record<string, string>)[replacement];
      }
      if (replacement !== node.textContent) node.textContent = replacement;
    }
    stage.querySelectorAll<HTMLElement>("img,[style]").forEach((el) => {
      for (const [from, to] of Object.entries(
        _images as Record<string, string>,
      )) {
        if (!/^(https?:\/\/|\/content-fixtures\/)/.test(to)) continue;
        if (el.getAttribute("src") === from) el.setAttribute("src", to);
        if (el.style.backgroundImage.includes(from))
          el.style.backgroundImage = `url("${to.replace(/["\\\n\r]/g, "")}")`;
      }
    });
    const child = stage.firstElementChild as HTMLElement | null;
    if (child) {
      const available = stage.clientWidth - 32;
      const natural = child.scrollWidth;
      if (natural > 0 && available > 0)
        child.style.zoom = String(Math.min(1, available / natural));
    }
    observer.observe(stage, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  };
  const observer = new MutationObserver(applyContent);
  observer.observe(stage, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  const resize = new ResizeObserver(applyContent);
  resize.observe(stage);
  root.render(
    createElement(BlockBoundary, {
      children: createElement(
        MotionConfig,
        { reducedMotion: "user" },
        createElement(
          Suspense,
          { fallback: createElement("p", null, "Loading block…") },
          createElement(componentFor(id), componentProps),
        ),
      ),
    }),
  );
  dispose = () => {
    cancelled = true;
    observer.disconnect();
    resize.disconnect();
    stage.removeEventListener("click", navigate);
    root.unmount();
  };
  return dispose;
}
export function mountContentDocument(doc: Document) {
  const disposers: Array<() => void> = [];
  let closed = false;
  doc.querySelectorAll<HTMLElement>("[data-content-block]").forEach((host) => {
    void mountContentBlock(
      host,
      host.dataset.contentBlock!,
      readBlockProps(host),
    ).then((dispose) => {
      if (closed) dispose();
      else disposers.push(dispose);
    });
  });
  return () => {
    closed = true;
    disposers.forEach((dispose) => dispose());
  };
}
export function registerContentBlocks(editor: Editor) {
  editor.DomComponents.addType("monz-content-block", {
    isComponent: (el) =>
      el.hasAttribute?.("data-content-block")
        ? { type: "monz-content-block" }
        : false,
    model: {
      defaults: {
        tagName: "div",
        droppable: false,
        editable: false,
        components: [],
        traits: [
          { type: "text", name: "aria-label", label: "Accessible label" },
          {
            type: "number",
            name: "data-block-height",
            label: "Minimum height",
          },
        ],
      },
    },
    view: {
      init() {
        this.listenTo(this.model, "change:attributes", () => this.render());
      },
      removed() {
        mounted.get(this.el)?.();
      },
      onRender() {
        const attrs = this.model.getAttributes();
        void mountContentBlock(
          this.el,
          attrs["data-content-block"],
          readBlockProps(this.el),
        );
      },
    },
  });
}
function LiveBlock({ id, settings = "{}" }: { id: string; settings?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current!;
    void mountContentBlock(node, id, JSON.parse(settings));
    return () => mounted.get(node)?.();
  }, [id, settings]);
  return <div ref={ref} />;
}
function BlockThumbnail({ id }: { id: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => setVisible(entries[0].isIntersecting),
      { rootMargin: "80px" },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="block-thumbnail">
      {visible && <LiveBlock id={id} />}
    </div>
  );
}
function PropertyControls({
  id,
  values,
  onChange,
}: {
  id: string;
  values: Record<string, unknown>;
  onChange: (name: string, value: unknown) => void;
}) {
  return (
    <div className="bench-property-controls">
      {blockFields(id).map((f) => {
        const value = values[f.name] ?? f.defaultValue;
        const bounded = f.numeric && f.min !== undefined && f.max !== undefined;
        const percent = bounded
          ? Math.max(
              0,
              Math.min(
                100,
                ((Number(value) - f.min!) / (f.max! - f.min!)) * 100,
              ),
            )
          : 0;
        return (
          <div
            className={`bench-property-row ${bounded ? "is-range" : ""}`}
            key={f.name}
            style={
              bounded
                ? ({ "--property-fill": percent + "%" } as React.CSSProperties)
                : undefined
            }
          >
            <span>{f.label}</span>
            {f.options.length ? (
              <select
                aria-label={f.label}
                value={scalar(value)}
                onChange={(e) => onChange(f.name, e.target.value)}
              >
                {f.options.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            ) : typeof f.defaultValue === "boolean" ? (
              <BuilderToggle
                label={f.label}
                checked={Boolean(value)}
                onChange={(v) => onChange(f.name, v)}
              />
            ) : (
              <>
                {bounded && (
                  <input
                    className="property-range"
                    aria-label={`${f.label} slider`}
                    type="range"
                    min={f.min}
                    max={f.max}
                    step={Number(f.defaultValue) % 1 !== 0 ? 0.01 : 1}
                    value={Number(value)}
                    onChange={(e) => onChange(f.name, Number(e.target.value))}
                  />
                )}
                <input
                  className="property-value"
                  aria-label={f.label}
                  type={f.numeric ? "number" : "text"}
                  min={f.min}
                  max={f.max}
                  step="any"
                  value={scalar(value)}
                  onChange={(e) =>
                    onChange(
                      f.name,
                      f.numeric
                        ? Math.min(
                            f.max ?? Infinity,
                            Math.max(
                              f.min ?? -Infinity,
                              Number(e.target.value),
                            ),
                          )
                        : e.target.value,
                    )
                  }
                />
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
export function BlockSettings({ selected }: { selected: Component | null }) {
  const [, refresh] = useState(0);
  const [copy, setCopy] = useState<string[]>([]),
    [images, setImages] = useState<string[]>([]);
  const [actions, setActions] = useState<string[]>([]);
  useEffect(() => {
    const timer = setTimeout(() => {
      const root = selected
        ?.getEl()
        ?.shadowRoot?.querySelector(".content-stage");
      if (!root) return;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const values = [];
      while (walker.nextNode()) {
        const s = walker.currentNode.textContent || "";
        if (s.trim().length > 1 && s.length < 150) values.push(s);
      }
      setCopy([...new Set(values)].slice(0, 30));
      setActions(
        [
          ...new Set(
            Array.from(root.querySelectorAll("button,a"))
              .map(
                (el) =>
                  el.getAttribute("aria-label") || el.textContent?.trim() || "",
              )
              .filter(Boolean),
          ),
        ].slice(0, 20),
      );
      setImages([
        ...new Set(
          Array.from(root.querySelectorAll<HTMLElement>("img,[style]"))
            .map(
              (el) =>
                el.getAttribute("src") ||
                el.style.backgroundImage.match(
                  /^url\(["']?(.*?)["']?\)$/,
                )?.[1] ||
                "",
            )
            .filter(Boolean),
        ),
      ]);
    }, 600);
    return () => clearTimeout(timer);
  }, [selected]);
  useEffect(() => {
    const change = () => refresh((n) => n + 1);
    selected?.on("change:attributes", change);
    return () => {
      selected?.off("change:attributes", change);
    };
  }, [selected]);
  const id = selected?.getAttributes()["data-content-block"];
  if (!id) return null;
  let values: Record<string, unknown> = {};
  try {
    values = JSON.parse(selected.getAttributes()["data-block-props"] || "{}");
  } catch {
    /* defaults */
  }
  const update = (name: string, value: unknown) =>
    selected.addAttributes({
      "data-block-props": JSON.stringify({ ...values, [name]: value }),
    });
  return (
    <section className="block-settings">
      {capabilityNotes[id] && <p className="muted">{capabilityNotes[id]}</p>}
      {actions.length > 0 && (
        <details>
          <summary>Action destinations</summary>
          <p>
            Optional links for buttons. Leave empty to keep the block’s local
            interaction.
          </p>
          {actions.map((name) => (
            <label key={name}>
              {name}
              <input
                type="text"
                placeholder="https://… or #section"
                value={scalar(
                  (values._links as Record<string, string>)?.[name] || "",
                )}
                onChange={(e) =>
                  update("_links", {
                    ...(values._links as object),
                    [name]: e.target.value,
                  })
                }
              />
            </label>
          ))}
        </details>
      )}
      <PropertyControls id={id} values={values} onChange={update} />
      {!!copy.length && (
        <details>
          <summary>Labels and content</summary>
          {copy.map((text, i) => (
            <label key={text}>
              Text {i + 1}
              <input
                value={String(
                  (values._text as Record<string, string>)?.[text] ?? text,
                )}
                onChange={(e) =>
                  update("_text", {
                    ...(values._text as object),
                    [text]: e.target.value,
                  })
                }
              />
            </label>
          ))}
        </details>
      )}
      {!!images.length && (
        <details>
          <summary>Images</summary>
          {images.map((src, i) => (
            <label key={src}>
              Image {i + 1} URL
              <input
                type="url"
                value={String(
                  (values._images as Record<string, string>)?.[src] ?? src,
                )}
                onChange={(e) =>
                  update("_images", {
                    ...(values._images as object),
                    [src]: e.target.value,
                  })
                }
              />
            </label>
          ))}
        </details>
      )}
      <button
        onClick={() => selected.addAttributes({ "data-block-props": "{}" })}
      >
        Reset block settings
      </button>
    </section>
  );
}
export function ContentLibrary({
  editor,
  onInserted,
  projectType = "content",
  insertInto,
  canvasMode = false,
}: {
  editor: Editor | null;
  onInserted: () => void;
  projectType?: ProjectType;
  insertInto?: import("grapesjs").Component | null;
  canvasMode?: boolean;
}) {
  const [query, setQuery] = useState(""),
    [category, setCategory] = useState("All"),
    [selected, setSelected] = useState<string | null>(null);
  const [previewProps, setPreviewProps] = useState<Record<string, unknown>>({});
  const order = [
    "Media",
    "Forms & Controls",
    "Navigation",
    "Feedback",
    "Interactive",
  ];
  const entries = contentBlocks
    .filter(
      (b) =>
        b.availability.includes(projectType) &&
        (category === "All" || b.category === category) &&
        `${b.name} ${b.description}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category));
  if (!contentBlocks.some((b) => b.availability.includes(projectType)))
    return (
      <div className="library-empty">
        <h3>Online Store blocks</h3>
        <p>
          No blocks are available for this project type yet. Your existing pages
          and editing tools remain available.
        </p>
      </div>
    );
  return (
    <div className="content-library">
      <div className="library-heading">
        <h3>Blocks</h3>
      </div>
      <BuilderSearch value={query} onChange={setQuery} />
      <select
        aria-label="Block category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      >
        {[
          "All",
          "Media",
          "Forms & Controls",
          "Navigation",
          "Feedback",
          "Interactive",
        ].map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      <p>{entries.length} blocks</p>
      <div className="catalog-list">
        {entries.map((b) => (
          <article
            key={b.id}
            draggable={canvasMode}
            onDragStart={(e) => {
              e.dataTransfer.setData(
                "application/monz-library",
                JSON.stringify({ kind: "content", id: b.id }),
              );
              e.dataTransfer.effectAllowed = "copy";
              document.body.classList.add("canvas-library-dragging");
            }}
            onDragEnd={() =>
              document.body.classList.remove("canvas-library-dragging")
            }
          >
            <BlockThumbnail id={b.id} />
            <button
              onClick={() => {
                setSelected(b.id);
                setPreviewProps({});
              }}
              aria-label={`Preview ${b.name}`}
            >
              <strong>{b.name}</strong>
              <span>{b.category} · Utility</span>
            </button>
          </article>
        ))}
      </div>
      {!entries.length && (
        <p>No matching blocks. Try another name or category.</p>
      )}
      {selected && (
        <Modal
          title={contentBlocks.find((b) => b.id === selected)!.name}
          onClose={() => setSelected(null)}
          wide
        >
          <div className="block-detail">
            <p>{contentBlocks.find((b) => b.id === selected)!.description}</p>
            {capabilityNotes[selected] && (
              <p className="muted">{capabilityNotes[selected]}</p>
            )}
            <div className="component-playground">
              <LiveBlock
                key={selected}
                id={selected}
                settings={JSON.stringify(previewProps)}
              />
            </div>
            <div className="preview-settings">
              <h3>Settings</h3>
              <PropertyControls
                id={selected}
                values={previewProps}
                onChange={(name, value) =>
                  setPreviewProps((p) => ({ ...p, [name]: value }))
                }
              />
            </div>
            <p className="muted">
              Try the controls above. Insert this utility on your page, then
              adjust it in Content settings.
            </p>
            <button
              className="primary"
              disabled={!editor}
              onClick={() => {
                if (!editor) return;
                if (canvasMode) {
                  const area =
                      editor.Canvas.getElement().getBoundingClientRect(),
                    point = canvasPoint(
                      editor,
                      area.left + area.width * 0.6,
                      area.top + area.height * 0.35,
                    );
                  const frame = addCanvasObject(
                    editor,
                    {
                      type: "monz-content-block",
                      name: contentBlocks.find((b) => b.id === selected)!.name,
                      attributes: {
                        "data-content-block": selected,
                        "data-block-version": "1",
                        "data-block-instance": crypto.randomUUID(),
                        "data-block-props": JSON.stringify(previewProps),
                      },
                      components: [],
                    },
                    point.x,
                    point.y,
                  );
                  editor.select(frame.getComponent().components().at(0));
                  setSelected(null);
                  onInserted();
                  return;
                }
                const current = editor.getSelected();
                const parent =
                  insertInto ||
                  (insertInto === null
                    ? editor.Pages.getSelected()?.getMainComponent()
                    : current?.parent() || editor.getWrapper());
                const at =
                  insertInto !== undefined
                    ? undefined
                    : current
                      ? parent?.components().indexOf(current)
                      : undefined;
                const block = parent?.append(
                  {
                    type: "monz-content-block",
                    name: contentBlocks.find((b) => b.id === selected)!.name,
                    attributes: {
                      "data-content-block": selected,
                      "data-block-version": "1",
                      "data-block-instance": crypto.randomUUID(),
                      "data-block-props": JSON.stringify(previewProps),
                    },
                    components: [],
                  },
                  at !== undefined ? { at: at + 1 } : {},
                )[0];
                if (block) editor.select(block);
                setSelected(null);
                onInserted();
              }}
            >
              {canvasMode
                ? "Add to canvas"
                : `Insert block ${editor?.getSelected() ? "after selection" : "at page end"}`}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
