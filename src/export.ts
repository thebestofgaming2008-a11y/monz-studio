import DOMPurify from "dompurify";
export type ExportPage = {
  id: string;
  name: string;
  html: string;
  css: string;
};
export const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
export function documentHtml(
  page: ExportPage,
  title = page.name,
  description = "",
  links: Record<string, string> = {},
  linkTarget = "_self",
  protectedFrame = false,
) {
  const safe = DOMPurify.sanitize(page.html, {
    FORBID_TAGS: [
      "script",
      "object",
      "embed",
      "iframe",
      "base",
      "meta",
      "link",
    ],
    FORBID_ATTR: ["srcdoc"],
    ADD_ATTR: ["target", "popover", "popovertarget", "popovertargetaction"],
  });
  const doc = new DOMParser().parseFromString(safe, "text/html");
  doc.querySelectorAll('a[href^="#page:"]').forEach((a) => {
    const id = a.getAttribute("href")!.slice(6);
    if (links[id]) {
      a.setAttribute("href", links[id]);
      a.setAttribute("target", linkTarget);
    }
  });
  doc
    .querySelectorAll('a[target="_blank"]')
    .forEach((a) => a.setAttribute("rel", "noopener noreferrer"));
  const html = doc.body.innerHTML;
  const policy=protectedFrame?'<meta http-equiv="Content-Security-Policy" content="script-src &#39;none&#39;; object-src &#39;none&#39;; base-uri &#39;none&#39;; frame-src &#39;none&#39;">':'';
  const css = page.css.replace(/<\/style/gi, "").replace(/@import[^;]+;/gi, "");
  return `<!doctype html><html lang="en"><head>${policy}<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}"><style>[hidden]{display:none!important}html{scroll-behavior:smooth}body{margin:0;font-family:Inter,Arial,sans-serif}img{max-width:100%}*{box-sizing:border-box}${css}\n@keyframes monz-fade{from{opacity:0}to{opacity:1}}@keyframes monz-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}@keyframes monz-zoom{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:scale(1)}}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}</style></head><body>${html}</body></html>`;
}
