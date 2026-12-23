import pageSources from "@/data/pageSources.json";

export type PageSource = { label: string; href: string; supports: string };

const SOURCES = pageSources.pages as Record<string, PageSource[]>;

/** External sources for a page's factual claims, or an empty list. */
export function getPageSources(path: string): PageSource[] {
  return SOURCES[path] ?? [];
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-12-23" -> "23 December 2026" (same output as sourcesHtml() in scripts/static-content.mjs). */
export function sourcesCheckedLabel(): string {
  const [year, month, day] = pageSources.checked.split("-").map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}
