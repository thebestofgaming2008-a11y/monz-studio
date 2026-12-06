import type { Component, Editor } from "grapesjs";
import { componentText } from "./themeModel";
import { escapeHtml } from "./export";
import { toggleSection } from "./composerModel";
import { cssValue } from "./utils";

export function InspectorFields({
  editor,
  selected,
  group,
  refresh,
}: {
  editor: Editor | null;
  selected: Component | null;
  group: string;
  refresh: () => void;
}) {
  if (!selected || !editor)
    return (
      <p className="panel-hint">
        Select a section or element to edit its {group.toLowerCase()}.
      </p>
    );
  const attrs = selected.getAttributes();
  const device = editor.Devices.getSelected();
  const media = device?.get("widthMedia");
  const ruleOptions = media
    ? { atRuleType: "media", atRuleParams: `(max-width: ${media})` }
    : {};
  const selector = `#${CSS.escape(selected.getId())}`;
  const rule = editor.Css.getRule(selector, ruleOptions);
  const style = rule?.getStyle() || {};
  function setStyle(name: string, value: string) {
    if (!editor || !selected) return;
    selected.addAttributes({ id: selected.getId() });
    editor.Css.setRule(selector, { ...style, [name]: value }, ruleOptions);
    editor.trigger("update");
    refresh();
  }
  const selectStyle = (
    label: string,
    property: string,
    values: [string, string][],
  ) => (
    <label>
      {label}
      <select
        aria-label={label}
        value={cssValue(style[property], "")}
        onChange={(e) => setStyle(property, e.target.value)}
      >
        <option value="">Inherit</option>
        {values.map(([value, name]) => (
          <option key={value} value={value}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
  if (group === "Layout")
    return (
      <div className="custom-properties">
        <div className="position-fields">{[['X','left'],['Y','top'],['W','width'],['H','height']].map(([label,property])=><label key={property}>{label}<input aria-label={`Element ${property}`} value={cssValue(style[property], '')} placeholder="Auto" onChange={e=>{const value=e.target.value;setStyle(property,/^-?\d+(\.\d+)?$/.test(value)?value+'px':value);}}/></label>)}</div>
        {selectStyle("Position", "position", [["relative","In flow"],["absolute","Free position"]])}
        <p className="panel-hint">
          Smaller widths inherit these settings.
        </p>
        {selectStyle("Arrangement", "display", [
          ["block", "Stack"],
          ["grid", "Grid"],
          ["flex", "Flex row"],
        ])}
        {selectStyle("Columns", "grid-template-columns", [
          ["1fr", "One"],
          ["repeat(2,minmax(0,1fr))", "Two"],
          ["repeat(3,minmax(0,1fr))", "Three"],
          ["repeat(4,minmax(0,1fr))", "Four"],
        ])}
        {selectStyle("Gap", "gap", [
          ["0", "None"],
          ["8px", "Small"],
          ["16px", "Medium"],
          ["24px", "Comfortable"],
          ["40px", "Spacious"],
        ])}
        {selectStyle("Content width", "max-width", [
          ["100%", "Full width"],
          ["1200px", "Wide"],
          ["960px", "Standard"],
          ["680px", "Reading"],
        ])}
        {selectStyle("Vertical padding", "padding-block", [
          ["0", "None"],
          ["24px", "Compact"],
          ["48px", "Standard"],
          ["72px", "Spacious"],
        ])}
        {selectStyle("Alignment", "text-align", [
          ["left", "Left"],
          ["center", "Center"],
          ["right", "Right"],
        ])}
      </div>
    );
  if (group === "Visibility")
    return (
      <div className="custom-properties">
        <label>
          <input
            type="checkbox"
            checked={!("hidden" in attrs)}
            onChange={() => {
              toggleSection(selected);
              refresh();
            }}
          />
          Visible on all devices
        </label>
        {selectStyle(
          `Display at ${device?.getName() || "Desktop"}`,
          "display",
          [
            ["none", "Hide at this width and smaller"],
            ["block", "Show as block"],
            ["grid", "Show as grid"],
            ["flex", "Show as flex"],
          ],
        )}
        <p className="panel-hint">
          Global hiding takes precedence over device settings. Hidden content
          stays editable in Layers.
        </p>
      </div>
    );
  const tag = selected.get("tagName") || "div";
  const simpleText =
    /^(h[1-6]|p|span|a|button|summary|figcaption)$/.test(tag) &&
    selected.components().models.every((c) => c.get("type") === "textnode");
  return (
    <div className="custom-properties">
      <label>
        Element name
        <input
          value={selected.get("name") || ""}
          placeholder={selected.getName()}
          onChange={(e) => {
            selected.set("name", e.target.value);
            refresh();
          }}
        />
      </label>
      {simpleText ? (
        <label>
          Text
          <textarea
            rows={4}
            value={componentText(selected)}
            onChange={(e) => {
              selected.components(escapeHtml(e.target.value));
              refresh();
            }}
          />
        </label>
      ) : (
        <p className="panel-hint">
          Select a text element in Layers, or double-click text on the canvas
          for rich-text editing.
        </p>
      )}
      {/^(h[1-6]|p)$/.test(tag) && (
        <label>
          Text role{" "}
          <select
            aria-label="Text role"
            value={tag}
            onChange={(e) => {
              selected.set("tagName", e.target.value);
              refresh();
            }}
          >
            {["h1", "h2", "h3", "h4", "h5", "h6", "p"].map((t) => (
              <option value={t} key={t}>
                {t === "p" ? "Paragraph" : `Heading ${t.slice(1)}`}
              </option>
            ))}
          </select>
        </label>
      )}
      {tag === "h1" && (
        <p className="panel-hint">
          Use one main heading per page. Use lower heading levels for sections.
        </p>
      )}
      {selectStyle("Typography", "font-family", [
        ["var(--display, Georgia, serif)", "Theme display"],
        ["var(--body, Arial, sans-serif)", "Theme body"],
      ])}
      {tag === "a" && (
        <label>
          Link destination
          <input
            key={selected.cid}
            defaultValue={attrs.href || ""}
            placeholder="https://… or #page:page-id"
            onBlur={(e) => {
              const value = e.target.value;
              if (
                /^(https?:\/\/[^\s/]+|mailto:\S+@\S+|tel:\+?[\d ()-]+|#[\w:.-]+|\/[^/\s])/i.test(
                  value,
                )
              ) {
                const next: Record<string, string | boolean> = {
                  ...attrs,
                  href: value,
                };
                delete next["data-link-review"];
                delete next["aria-disabled"];
                selected.setAttributes(next);
              } else
                selected.addAttributes({
                  href: "",
                  "data-link-review": "required",
                  "aria-disabled": "true",
                });
              refresh();
            }}
          />
        </label>
      )}
      {selected.is("image") && (
        <>
          <label>
            Alternative text
            <input
              value={attrs.alt || ""}
              onChange={(e) => {
                selected.addAttributes({ alt: e.target.value });
                refresh();
              }}
            />
          </label>
          {selectStyle("Image fit", "object-fit", [
            ["cover", "Fill and crop"],
            ["contain", "Fit entirely"],
          ])}
          {selectStyle("Image focal point", "object-position", [
            ["center", "Center"],
            ["top", "Top"],
            ["bottom", "Bottom"],
            ["left", "Left"],
            ["right", "Right"],
          ])}
          {selectStyle("Aspect ratio", "aspect-ratio", [
            ["auto", "Original"],
            ["1 / 1", "Square"],
            ["3 / 4", "Portrait"],
            ["4 / 3", "Landscape"],
            ["16 / 9", "Wide"],
          ])}
        </>
      )}
    </div>
  );
}
