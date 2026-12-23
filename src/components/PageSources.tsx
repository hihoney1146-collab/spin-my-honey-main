import { getPageSources, sourcesCheckedLabel } from "@/lib/pageSources";

/**
 * External sources for a page's factual claims (src/data/pageSources.json).
 * Each entry was opened and read on the "checked" date, and its note says only
 * what that page showed. Renders nothing for pages without sources.
 * Static twin: sourcesHtml() in scripts/static-content.mjs.
 */
export function PageSources({ path, className }: { path: string; className?: string }) {
  const sources = getPageSources(path);
  if (!sources.length) return null;
  return (
    <section className={className} aria-labelledby="page-sources-heading">
      <h2 id="page-sources-heading" className="text-xl md:text-2xl font-bold mb-3">
        Sources
      </h2>
      <p className="text-sm text-muted-foreground mb-3">
        Each source was opened and checked on {sourcesCheckedLabel()}.
      </p>
      <ul className="space-y-2 text-sm">
        {sources.map((source) => (
          <li key={source.href}>
            <a
              href={source.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline underline-offset-2 hover:opacity-90"
            >
              {source.label}
            </a>
            <span className="text-muted-foreground"> ({source.supports}).</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
