import { Helmet } from "react-helmet";

/**
 * The pre-rendered HTML carries JSON-LD (scripts/generate-static-pages.mjs marks each
 * block data-static-jsonld) so crawlers that read raw HTML see it. After hydration,
 * Helmet adds the page's own JSON-LD next to it, which used to leave two copies of
 * every entity in the rendered DOM (two FAQPage, two BreadcrumbList, ...).
 *
 * After each Helmet update this removes the static blocks whose @type the page has
 * just rendered itself, and keeps the ones it does not cover. Once the visitor has
 * navigated away from the first page, every static block belongs to another URL, so
 * all of them go.
 */
const INITIAL_PATH = typeof window === "undefined" ? "" : window.location.pathname;

function blockTypes(script: Element): string[] {
  try {
    const parsed: unknown = JSON.parse(script.textContent ?? "");
    const nodes = Array.isArray(parsed) ? parsed : [parsed];
    return nodes
      .map((node) => (node && typeof node === "object" ? (node as Record<string, unknown>)["@type"] : undefined))
      .filter((type): type is string => typeof type === "string");
  } catch {
    return [];
  }
}

function handOffStaticJsonLd() {
  if (typeof document === "undefined") return;
  const staticBlocks = document.querySelectorAll('script[type="application/ld+json"][data-static-jsonld]');
  if (staticBlocks.length === 0) return;

  const leftFirstPage = window.location.pathname !== INITIAL_PATH;
  const rendered = new Set(
    Array.from(
      document.querySelectorAll('script[type="application/ld+json"]:not([data-static-jsonld])'),
    ).flatMap(blockTypes),
  );

  staticBlocks.forEach((block) => {
    const types = blockTypes(block);
    if (leftFirstPage || (types.length > 0 && types.every((type) => rendered.has(type)))) {
      block.remove();
    }
  });
}

export function StaticJsonLdHandoff() {
  return <Helmet onChangeClientState={handOffStaticJsonLd} />;
}
