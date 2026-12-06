import DOMPurify from "dompurify";
const forbidden = [
  "script",
  "iframe",
  "object",
  "embed",
  "base",
  "meta",
  "link",
];
export function cleanProject(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(cleanProject);
  if (value && typeof value === "object") {
    const node = value as Record<string, unknown>;
    if (
      forbidden.includes(
        (typeof node.tagName === "string" ? node.tagName : "").toLowerCase(),
      ) ||
      ["script", "custom-code", "iframe"].includes(
        typeof node.type === "string" ? node.type : "",
      )
    )
      return { tagName: "div", components: [] };
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (
        [
          "script",
          "script-export",
          "__proto__",
          "constructor",
          "prototype",
          "srcdoc",
        ].includes(k) ||
        /^on[a-z]+$/i.test(k)
      )
        continue;
      if (
        ["href", "src", "action", "formaction", "xlink:href"].includes(
          k.toLowerCase(),
        ) &&
        typeof v === "string" &&
        /^(javascript|vbscript|data):/i.test(
          [...v].filter((c) => c.charCodeAt(0) > 32).join(""),
        )
      )
        continue;
      out[k] =
        typeof v === "string" &&
        !(node.type === "textnode" && k === "content") &&
        ["content", "components", "component"].includes(k)
          ? DOMPurify.sanitize(v, {
              FORBID_TAGS: forbidden,
              FORBID_ATTR: ["srcdoc"],
            })
          : cleanProject(v);
    }
    return out;
  }
  return value;
}
