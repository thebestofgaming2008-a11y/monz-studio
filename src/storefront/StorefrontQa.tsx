import { useRef } from "react";
import { documentHtml } from "../export";
import { emptySession } from "./commerce";
import { mountPreviewCommerce } from "./previewRuntime";
import {
  createStorefrontThemePages,
  storefrontPageTypes,
  storefrontThemes,
  type StorefrontPageType,
} from "./storefrontThemes";

export default function StorefrontQa() {
  const params = new URLSearchParams(location.search);
  const theme =
    storefrontThemes.find((entry) => entry.id === params.get("theme")) ||
    storefrontThemes[0];
  const requested = params.get("page") as StorefrontPageType | null;
  const pageType = storefrontPageTypes.includes(requested as StorefrontPageType)
    ? (requested as StorefrontPageType)
    : "home";
  const pages = createStorefrontThemePages(theme, `qa-${theme.id}`, true);
  const page = pages.find((entry) => entry.type === pageType) || pages[0];
  const cleanup = useRef<() => void>(() => {});
  return (
    <iframe
      title={`${theme.name} ${pageType} QA`}
      data-qa-theme={theme.id}
      data-qa-page={pageType}
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", border: 0 }}
      sandbox="allow-same-origin allow-forms"
      srcDoc={documentHtml(
        page,
        page.name,
        theme.description,
        Object.fromEntries(pages.map((entry) => [entry.id, `?storefront-qa=1&theme=${theme.id}&page=${entry.type}`])),
        "_top",
      )}
      onLoad={(event) => {
        cleanup.current();
        const doc = event.currentTarget.contentDocument;
        if (!doc) return;
        cleanup.current = mountPreviewCommerce(
          doc,
          theme.catalog,
          emptySession(`qa-${theme.id}`, theme.catalog),
          () => {},
        );
        doc.documentElement.dataset.qaReady = "true";
      }}
    />
  );
}
