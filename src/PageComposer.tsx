import { useMemo, useState } from "react";
import type { Editor } from "grapesjs";
import { Modal } from "./ui";
import { themes as legacyThemes, pageTypes, pageNames, type PageType } from "./themes";
import {
  createPagesForTheme,
  storefrontThemes,
} from "./storefront/storefrontThemes";
import { documentHtml, escapeHtml } from "./export";

export function PageComposer({
  editor,
  onClose,
  onCreated,
  projectType = 'store',
}: {
  editor: Editor;
  onClose: () => void;
  onCreated: () => void;
  projectType?: 'content'|'store';
}) {
  const [type, setType] = useState<PageType | "campaign">("content");
  const [name, setName] = useState("");
  const [template, setTemplate] = useState("blank");
  const [instance] = useState(() => `page-${crypto.randomUUID().slice(0, 8)}`);
  const full = editor.Pages.getAll().length >= 50;
  const label = type === "campaign" ? "Campaign" : pageNames[type];
  const preview = useMemo(() => {
    const theme = [...storefrontThemes, ...legacyThemes].find(
      (t) => t.id === template,
    );
    if (theme && (type !== "campaign" || storefrontThemes.includes(theme as never))) {
      const pages = createPagesForTheme(theme, instance);
      const page = pages.find((p) => p.id === `${instance}-${type}`)!;
      // Map links to existing pages rather than create references to pages not inserted.
      let html = page.html;
      for (const kind of pageTypes) {
        const target = editor.Pages.getAll().find(
          (p) =>
            p.get("monzPageType") === kind ||
            String(p.getId()).endsWith(`-${kind}`) ||
            p.getId() === kind,
        );
        const pattern = `href="#page:${instance}-${kind}"`;
        html = html
          .split(pattern)
          .join(
            kind === type
              ? `href="#page:${page.id}"`
              : target
                ? `href="#page:${target.getId()}"`
                : 'aria-disabled="true" title="Create and link this page before publishing" data-link-review="required"',
          );
      }
      return { ...page, html };
    }
    return {
      id: `${instance}-${type}`,
      name: label,
      css: "",
      html: `<main data-page-type="${type}"><section data-section-key="content" data-section-id="${instance}-intro"><h1>${escapeHtml(name.trim() || label)}</h1><p>Add your content here.</p></section></main>`,
    };
  }, [editor, instance, label, name, template, type]);
  function create() {
    if (editor.Pages.getAll().length >= 50) return;
    editor.addStyle(preview.css);
    const page = editor.Pages.add({
      id: preview.id,
      name: name.trim() || label,
      component: preview.html,
      monzPageType: type,
    });
    if (page) editor.Pages.select(page);
    editor.trigger("update");
    onCreated();
  }
  return (
    <Modal title="Create a page" onClose={onClose} wide>
      <div className="page-composer">
        <div className="page-composer-fields">
          <label>
            Page type
            <select
              value={type}
              onChange={(e) => setType(e.target.value as typeof type)}
            >
              {pageTypes.filter(p=>projectType!=='content'||!['product','collection','cart','search','shipping','returns'].includes(p)).map((p) => (
                <option key={p} value={p}>
                  {pageNames[p]}
                </option>
              ))}
              <option value="campaign">Campaign / landing</option>
            </select>
          </label>
          <label>
            Page name
            <input
              value={name}
              placeholder={label}
              maxLength={100}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Starting point
            <select
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
            >
              <option value="blank">Guided blank page</option>
              {(projectType==='content'?[]:[...storefrontThemes, ...legacyThemes])
                .filter((theme) => type !== "campaign" || storefrontThemes.some((entry) => entry.id === theme.id))
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} · {storefrontThemes.some((entry) => entry.id === t.id) ? "new storefront" : "legacy compatible"}
                  </option>
                ))}
            </select>
          </label>
          <p>
            Creates a new page. Existing pages stay in place. Unavailable
            navigation destinations are marked for linking.
          </p>
          <p>{editor.Pages.getAll().length} of 50 page slots used</p>
          {full && (
            <p role="alert">This website has reached its 50-page limit.</p>
          )}
          <button className="primary" disabled={full} onClick={create}>
            Create page
          </button>
        </div>
        <iframe
          title="Page template preview"
          sandbox=""
          srcDoc={documentHtml(preview)}
        />
      </div>
    </Modal>
  );
}
