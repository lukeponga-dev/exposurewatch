import { Marked, Renderer } from "marked";

const sources = import.meta.glob<string>(
  ["/docs/**/*.md", "/README.md", "/API-Reference.MD"],
  { query: "?raw", import: "default", eager: true },
);

const DOC_ORDER = [
  "overview",
  "getting-started",
  "product-requirements",
  "roadmap",
  "architecture",
  "api",
  "api-reference",
  "operations",
  "decisions",
  "decisions/0001-exposure-level-contract",
  "decisions/0002-unified-sveltekit-proxy",
];

function slugFromPath(path: string): string {
  if (path === "/README.md") return "getting-started";
  if (path === "/API-Reference.MD") return "api-reference";
  return path
    .replace(/^\/docs\//, "")
    .replace(/\.md$/i, "")
    .replace(/\/README$/i, "");
}

function groupFromPath(path: string): string {
  if (path.includes("/decisions/")) return "Decisions";
  if (
    path === "/API-Reference.MD" ||
    path.endsWith("/api.md") ||
    path.endsWith("/architecture.md")
  ) {
    return "Engineering";
  }
  return "Project";
}

export const documents = Object.entries(sources)
  .map(([path, content]) => ({
    slug: slugFromPath(path),
    path,
    title: content.match(/^#\s+(.+)$/m)?.[1] ?? slugFromPath(path),
    content,
    group: groupFromPath(path),
  }))
  .sort((a, b) => {
    const ia = DOC_ORDER.indexOf(a.slug);
    const ib = DOC_ORDER.indexOf(b.slug);
    return (
      (ia === -1 ? DOC_ORDER.length : ia) - (ib === -1 ? DOC_ORDER.length : ib)
    );
  });

export const groups = ["Project", "Engineering", "Decisions"];

export function renderDocument(document: (typeof documents)[number]) {
  const headings: { id: string; text: string; level: number }[] = [];
  const usedIds = new Map<string, number>();
  const markdown = new Marked();
  const defaultRenderer = new Renderer();

  markdown.use({
    renderer: {
      heading(token) {
        const base =
          token.text
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, "")
            .trim()
            .replace(/\s+/g, "-") || "section";
        const count = usedIds.get(base) ?? 0;
        usedIds.set(base, count + 1);
        const id = count ? `${base}-${count}` : base;

        if (token.depth === 2 || token.depth === 3) {
          headings.push({
            id,
            text: token.text.replace(/[`*]/g, ""),
            level: token.depth,
          });
        }

        return `<h${token.depth} id="${id}">${this.parser.parseInline(token.tokens)}</h${token.depth}>`;
      },
      link(token) {
        const href = token.href;
        if (!/^(https?:|mailto:|#)/i.test(href)) {
          const resolved = new URL(href, `https://docs.local${document.path}`);
          const target = documents.find(
            (item) =>
              item.path.toLowerCase() ===
              decodeURIComponent(resolved.pathname).toLowerCase(),
          );

          token.href = target
            ? `/docs/${target.slug}${resolved.hash}`
            : `https://github.com/lukeponga-dev/exposurewatch/blob/main${resolved.pathname}${resolved.hash}`;
        }

        if (
          /^https:\/\/github\.com\/lukeponga-dev\/exposurewatch\/README\.md$/i.test(
            token.href,
          )
        ) {
          token.href = "/docs/getting-started";
        }

        if (!/^(https?:|mailto:|#|\/docs\/)/i.test(token.href)) {
          token.href = "#";
        }

        return defaultRenderer.link.call(this, token);
      },
      table(token) {
        return `<div class="table-wrap">${defaultRenderer.table.call(this, token)}</div>`;
      },
      html(token) {
        return token.text
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;");
      },
    },
  });

  return { html: markdown.parse(document.content) as string, headings };
}
