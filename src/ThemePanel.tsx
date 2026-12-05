import { cssValue } from "./utils";
import {
  findThemeComponents as find,
  componentText,
  applyThemeSettings,
} from "./themeModel";
import { useEffect, useState } from "react";
import type { Editor, Component } from "grapesjs";
import {
  themes as legacyThemes,
  colorRoles,
  fontChoices,
  contrastWarnings,
  sectionRegistry,
  sectionHtml,
  pageTypes,
  type ThemeSettings,
  type PageType,
} from "./themes";
import {
  isStorefrontTheme,
  storefrontThemes,
} from "./storefront/storefrontThemes";

function themeRoot(ed: Editor) {
  const page = ed.Pages.getSelected();
  return page
    ? find(page.getMainComponent(), "[data-theme-instance]")[0]
    : undefined;
}
function ColorToken({
  name,
  value,
  onCommit,
}: {
  name: string;
  value: string;
  onCommit: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const valid = /^#[0-9a-f]{6}$/i.test(draft);
  return (
    <label>
      {name}
      <div className="theme-color-control">
        <input
          aria-label={`${name} picker`}
          type="color"
          value={value}
          onInput={(e) => {
            setDraft(e.currentTarget.value);
            onCommit(e.currentTarget.value);
          }}
        />
        <input
          aria-label={name}
          value={draft}
          maxLength={7}
          aria-invalid={!valid}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => {
            if (valid) onCommit(draft);
            else setDraft(value);
          }}
        />
      </div>
    </label>
  );
}
export function ThemePanel({
  editor,
  openLibrary,
}: {
  editor: Editor | null;
  openLibrary: () => void;
}) {
  const [, refresh] = useState(0);
  const [tab, setTab] = useState("Brand");
  const [editing, setEditing] = useState<Component | null>(null);
  useEffect(() => {
    if (!editor) return;
    const update = () => refresh((x) => x + 1);
    editor.on("update page component:selected", update);
    return () => {
      editor.off("update page component:selected", update);
    };
  }, [editor]);
  const root = editor ? themeRoot(editor) : undefined;
  const attrs = root?.getAttributes();
  const theme = [...storefrontThemes, ...legacyThemes].find(
    (t) => t.id === attrs?.["data-theme-id"],
  );
  if (!editor || !root || !theme)
    return (
      <div className="theme-settings">
        <h3>Storefront themes</h3>
        <p>
          Choose an original theme to add its editable pages to this website.
        </p>
        <button onClick={openLibrary}>Browse storefront themes</button>
      </div>
    );
  let settings: ThemeSettings = theme.settings;
  try {
    const stored = JSON.parse(attrs?.["data-theme-settings"] || "{}");
    settings = {
      ...theme.settings,
      ...stored,
      colors: { ...theme.settings.colors, ...stored.colors },
    };
  } catch {
    /* Older pages use original tokens. */
  }
  const instance = String(attrs?.["data-theme-instance"]);
  const roots = editor.Pages.getAll().flatMap((p) =>
    find(p.getMainComponent(), `[data-theme-instance="${instance}"]`),
  );
  const update = (next: ThemeSettings) => {
    applyThemeSettings(editor, theme, instance, next);
  };
  const main = find(root, "main")[0];
  const sections = main?.components().models || [];
  const active = editing && sections.includes(editing) ? editing : null;
  const heading = active ? find(active, "h1,h2")[0] : undefined;
  const paragraph = active ? find(active, "p:not(.mt-kicker)")[0] : undefined;
  const action = active ? find(active, "a")[0] : undefined;
  const image = active ? find(active, "img")[0] : undefined;
  const warnings = contrastWarnings(settings);
  const ids = Object.fromEntries(
    pageTypes.map((p) => [p, `${instance}-${p}`]),
  ) as Record<PageType, string>;
  const setText = (c: Component | undefined, value: string) => {
    c?.components([
      {
        type: "textnode",
        content: value
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;"),
      },
    ]);
  };
  return (
    <div className="theme-settings">
      <h3>{theme.name}</h3>
      <p className="muted">Version 1 · Research-informed</p>
      <div className="theme-panel-tabs">
        {["Brand", "Sections"].map((x) => (
          <button
            key={x}
            className={tab === x ? "selected" : ""}
            onClick={() => setTab(x)}
          >
            {x}
          </button>
        ))}
        <button onClick={openLibrary}>Library</button>
      </div>
      {tab === "Brand" ? (
        <>
          <p className="panel-hint">
            These settings affect only this set of theme pages. Page content
            stays intact.
          </p>
          <label>
            Store wordmark
            <input
              value={
                find(root, ".mt-wordmark")[0]?.getEl()?.textContent ||
                find(root, ".mt-wordmark")[0]?.get("content") ||
                ""
              }
              onChange={(e) =>
                roots.forEach((r) => {
                  setText(find(r, ".mt-wordmark")[0], e.target.value);
                  const footer = find(r, ".mt-footer")[0];
                  if (footer) setText(find(footer, "h2")[0], e.target.value);
                })
              }
            />
          </label>
          <h3>Palette</h3>
          <div className="theme-token-grid">
            {colorRoles.map((role) => (
              <ColorToken
                key={role + settings.colors[role]}
                name={role.replace(/([A-Z])/g, " $1")}
                value={settings.colors[role]}
                onCommit={(value) =>
                  update({
                    ...settings,
                    colors: { ...settings.colors, [role]: value },
                  })
                }
              />
            ))}
          </div>
          {warnings.length > 0 && (
            <div className="theme-warning" role="status">
              {warnings.map((w) => (
                <p key={w}>{w}</p>
              ))}
              <button
                onClick={() =>
                  update({ ...settings, colors: theme.settings.colors })
                }
              >
                Restore accessible default palette
              </button>
            </div>
          )}
          <h3>Typography</h3>
          {(["displayFont", "bodyFont"] as const).map((k) => (
            <label key={k}>
              {k === "displayFont" ? "Headings" : "Body and UI"}
              <select
                value={settings[k]}
                onChange={(e) => update({ ...settings, [k]: e.target.value })}
              >
                {[theme.settings[k], ...fontChoices]
                  .filter((font, index, all) => all.indexOf(font) === index)
                  .map((f) => (
                  <option key={f}>{f}</option>
                  ))}
              </select>
            </label>
          ))}
          <h3>Layout</h3>
          {(
            [
              {
                key: "width",
                label: "Container width",
                min: 960,
                max: 1440,
                step: 40,
              },
              {
                key: "density",
                label: "Section spacing",
                min: 48,
                max: 112,
                step: 8,
              },
              {
                key: "radius",
                label: "Corner radius",
                min: 0,
                max: 32,
                step: 4,
              },
            ] as const
          ).map((x) => (
            <label key={x.key}>
              {x.label} · {settings[x.key]}px
              <input
                type="range"
                min={x.min}
                max={x.max}
                step={x.step}
                value={settings[x.key]}
                onChange={(e) =>
                  update({ ...settings, [x.key]: Number(e.target.value) })
                }
              />
            </label>
          ))}
          <label>
            Header
            <select
              value={settings.header}
              onChange={(e) =>
                update({
                  ...settings,
                  header: e.target.value as ThemeSettings["header"],
                })
              }
            >
              <option value="compact">Compact navigation</option>
              <option value="expressive">Expressive wordmark</option>
            </select>
          </label>
          <label>
            Footer
            <select
              value={settings.footer}
              onChange={(e) =>
                update({
                  ...settings,
                  footer: e.target.value as ThemeSettings["footer"],
                })
              }
            >
              <option value="columns">Information columns</option>
              <option value="compact">Compact links</option>
            </select>
          </label>
          <label>
            Product cards
            <select
              value={settings.card}
              onChange={(e) =>
                update({
                  ...settings,
                  card: e.target.value as ThemeSettings["card"],
                })
              }
            >
              <option value="plain">Plain</option>
              <option value="raised">Surface cards</option>
            </select>
          </label>
          <button
            onClick={() => {
              if (
                !confirm(
                  "Copy this page’s header and footer to the other pages in this theme set? Their header/footer edits will be replaced.",
                )
              )
                return;
              for (const selector of [
                isStorefrontTheme(theme) ? ".sf-header" : ".mt-header",
                isStorefrontTheme(theme) ? ".sf-footer" : ".mt-footer",
              ]) {
                const original = find(root, selector)[0];
                if (original)
                  roots
                    .filter((r) => r !== root)
                    .forEach((r) =>
                      find(r, selector)[0]?.replaceWith(original.toJSON()),
                    );
              }
            }}
          >
            Sync this header and footer
          </button>
        </>
      ) : (
        <>
          {isStorefrontTheme(theme) ? (
            <p className="panel-hint">
              Add from the 41-section catalog in the Add panel. Sections inherit
              this theme’s type, color, spacing, and responsive rules.
            </p>
          ) : (
            <label>
              Add section
              <select
              defaultValue=""
              onChange={(e) => {
                if (!e.target.value || !main) return;
                const html = sectionHtml(
                  e.target.value,
                  theme,
                  ids,
                  false,
                ).replace(
                  "<section",
                  `<section data-section-key="${e.target.value}" data-schema-version="1" data-section-id="${crypto.randomUUID()}" data-variant="${theme.id}"`,
                );
                const added = main.append(html)[0];
                setEditing(added);
                editor.select(added);
                e.target.value = "";
              }}
            >
              <option value="">Choose a section…</option>
              {sectionRegistry.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.name}
                </option>
              ))}
              </select>
            </label>
          )}
          {sections.map((s, i) => (
            <div className="theme-section-row" key={s.cid}>
              <strong>
                {i + 1}. {s.getAttributes()["data-section-key"] || s.getName()}
              </strong>
              <div>
                <button
                  onClick={() => {
                    setEditing(s);
                    editor.select(s);
                  }}
                >
                  Edit
                </button>
                <button
                  aria-label={`Move section ${i + 1} up`}
                  disabled={i === 0}
                  onClick={() => s.move(main, { at: i - 1 })}
                >
                  ↑
                </button>
                <button
                  aria-label={`Move section ${i + 1} down`}
                  disabled={i === sections.length - 1}
                  onClick={() => s.move(main, { at: i + 2 })}
                >
                  ↓
                </button>
                <button
                  onClick={() => {
                    const c = s.clone();
                    c.addAttributes({ "data-section-id": crypto.randomUUID() });
                    main?.append(c, { at: i + 1 });
                  }}
                >
                  Duplicate
                </button>
                <button
                  onClick={() =>
                    s.addStyle({
                      display: s.getStyle().display === "none" ? "" : "none",
                    })
                  }
                >
                  {s.getStyle().display === "none" ? "Show" : "Hide"}
                </button>
                <button
                  onClick={() => {
                    s.remove();
                    setEditing(null);
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
          {active && (
            <div>
              <h3>Edit section fields</h3>
              {heading && (
                <label>
                  Heading
                  <input
                    value={componentText(heading)}
                    onChange={(e) => setText(heading, e.target.value)}
                  />
                </label>
              )}
              {paragraph && (
                <label>
                  Supporting copy
                  <textarea
                    value={componentText(paragraph)}
                    onChange={(e) => setText(paragraph, e.target.value)}
                  />
                </label>
              )}
              {action && (
                <>
                  <label>
                    Link label
                    <input
                      value={componentText(action)}
                      onChange={(e) => setText(action, e.target.value)}
                    />
                  </label>
                  <label>
                    Link destination
                    <select
                      value={action.getAttributes().href || ""}
                      onChange={(e) =>
                        action.addAttributes({ href: e.target.value })
                      }
                    >
                      <option value="" disabled>
                        Choose page
                      </option>
                      {editor.Pages.getAll().map((p) => (
                        <option key={p.getId()} value={"#page:" + p.getId()}>
                          {p.getName()}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              )}
              {image && (
                <>
                  <label>
                    Image alternative text
                    <input
                      value={image.getAttributes().alt || ""}
                      onChange={(e) =>
                        image.addAttributes({ alt: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Image crop
                    <select
                      value={cssValue(image.getStyle()["object-fit"], "cover")}
                      onChange={(e) =>
                        image.addStyle({ "object-fit": e.target.value })
                      }
                    >
                      <option>cover</option>
                      <option>contain</option>
                    </select>
                  </label>
                  <label>
                    Image focal point
                    <select
                      value={cssValue(
                        image.getStyle()["object-position"],
                        "center",
                      )}
                      onChange={(e) =>
                        image.addStyle({ "object-position": e.target.value })
                      }
                    >
                      {["center", "top", "bottom", "left", "right"].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                  <button
                    onClick={() => {
                      editor.select(image);
                      editor.runCommand("open-assets", { target: image });
                    }}
                  >
                    Replace image from assets
                  </button>
                </>
              )}
              <p className="panel-hint">
                Select any nested element on the canvas for additional text,
                layout, link, and effect controls.
              </p>
            </div>
          )}
        </>
      )}
      <h3>Page readiness</h3>
      <p className="panel-hint">
        Replace content prompts and artwork, review policy text, and remove
        unsupported commerce sections before publishing. This does not connect
        commerce.
      </p>
      <label>
        <input
          type="checkbox"
          checked={attrs?.["data-theme-review"] === "reviewed"}
          onChange={(e) =>
            root.addAttributes({
              "data-theme-review": e.target.checked ? "reviewed" : "required",
            })
          }
        />{" "}
        I reviewed this page’s content and links.
      </label>
    </div>
  );
}
