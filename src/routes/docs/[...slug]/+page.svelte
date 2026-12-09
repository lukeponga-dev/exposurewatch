<script lang="ts">
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();
  let query = $state("");
  let navOpen = $state(false);

  const filtered = $derived(
    data.documents.filter((doc) =>
      doc.title.toLowerCase().includes(query.toLowerCase()),
    ),
  );
  const isNavExpanded = $derived(navOpen || query.trim().length > 0);
</script>

<svelte:head>
  <title>{data.document.title} — ExposureWatch Docs</title>
  <meta
    name="description"
    content={`ExposureWatch documentation: ${data.document.title}`}
  />
</svelte:head>

<div class="container docs-grid">
  <aside class="sidebar">
    <div class="sidebar-top">
      <div>
        <p class="eyebrow">Knowledge base</p>
        <h2>Documentation</h2>
      </div>
      <button
        type="button"
        class="mobile-nav-toggle"
        aria-expanded={isNavExpanded}
        aria-controls="docs-sidebar-nav"
        onclick={() => (navOpen = !navOpen)}
      >
        <span>{isNavExpanded ? "Hide menu" : "Browse docs"}</span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          class:rotated={isNavExpanded}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
    </div>

    <label for="doc-search" class="sr-only">Find a document</label>
    <input
      id="doc-search"
      type="search"
      placeholder="Find a document…"
      bind:value={query}
    />

    <div
      id="docs-sidebar-nav"
      class="sidebar-nav-wrap"
      class:open={isNavExpanded}
    >
      <nav aria-label="Documentation">
        {#each data.groups as group}
          {#if filtered.some((doc) => doc.group === group)}
            <div class="nav-group">
              <h3>{group}</h3>
              {#each filtered.filter((doc) => doc.group === group) as doc}
                <a
                  href={`/docs/${doc.slug}`}
                  class:active={doc.slug === data.document.slug}
                  aria-current={doc.slug === data.document.slug
                    ? "page"
                    : undefined}
                  onclick={() => (navOpen = false)}
                >
                  {doc.title}
                </a>
              {/each}
            </div>
          {/if}
        {/each}
        {#if filtered.length === 0}
          <p class="no-results">No matching documents.</p>
        {/if}
      </nav>
      <a
        class="source-link"
        href="https://github.com/lukeponga-dev/exposurewatch/tree/main/docs"
        target="_blank"
        rel="noreferrer"
      >
        Browse source on GitHub
      </a>
    </div>
  </aside>

  <main id="doc-content" class="doc-article">
    <div class="doc-meta">
      <span class="meta-group">{data.document.group}</span>
      <span class="meta-count">{data.documents.length} documents</span>
    </div>

    {#if data.headings.length > 0}
      <details class="inline-toc">
        <summary>On this page ({data.headings.length})</summary>
        <nav aria-label="On this page">
          {#each data.headings as heading}
            <a href={`#${heading.id}`} class:subheading={heading.level === 3}>
              {heading.text}
            </a>
          {/each}
        </nav>
      </details>
    {/if}

    <article class="prose">
      {@html data.html}
    </article>

    <div class="doc-footer">
      <span>Docs are built from the repository Markdown files.</span>
      <a
        href={`https://github.com/lukeponga-dev/exposurewatch/blob/main${data.document.path}`}
        target="_blank"
        rel="noreferrer"
      >
        View this page’s source
      </a>
    </div>
  </main>

  <aside class="toc">
    <nav aria-label="On this page">
      <h2>On this page</h2>
      {#each data.headings as heading}
        <a href={`#${heading.id}`} class:subheading={heading.level === 3}>
          {heading.text}
        </a>
      {/each}
    </nav>
  </aside>
</div>

<style>
  .docs-grid {
    --container-max: 1440px;
    flex: 1;
    display: grid;
    grid-template-columns: 240px minmax(0, 820px) 200px;
    gap: clamp(1.5rem, 3vw, 3rem);
    padding: clamp(1.25rem, 3vw, 2.5rem) 0 clamp(2.5rem, 5vw, 4rem);
    align-items: start;
  }

  .sidebar {
    position: sticky;
    top: 1.5rem;
    min-width: 0;
  }

  .sidebar-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1rem;
  }

  .eyebrow {
    font: 700 0.7rem var(--font-mono);
    letter-spacing: 0.08em;
    color: var(--accent);
    text-transform: uppercase;
    margin: 0 0 0.35rem;
  }

  .sidebar h2 {
    font-size: 1.3rem;
    margin: 0;
    letter-spacing: -0.03em;
    color: var(--text-primary);
    font-weight: 750;
  }

  .mobile-nav-toggle {
    display: none;
    align-items: center;
    gap: 0.45rem;
    min-height: 44px;
    padding: 0.5rem 0.9rem;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text-primary);
    font-size: 0.84rem;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
  }

  .mobile-nav-toggle:hover {
    border-color: var(--accent);
    color: var(--accent);
  }

  .mobile-nav-toggle:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .mobile-nav-toggle svg {
    transition: transform 0.2s ease;
  }

  .mobile-nav-toggle svg.rotated {
    transform: rotate(180deg);
  }

  input {
    width: 100%;
    min-height: 44px;
    padding: 0.65rem 0.9rem;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text-primary);
    border-radius: 8px;
    font-size: 1rem;
    outline: none;
    transition:
      border-color 0.15s,
      box-shadow 0.15s;
  }

  input::placeholder {
    color: var(--text-tertiary);
  }

  input:hover {
    border-color: var(--accent);
  }

  input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(0, 107, 115, 0.2);
  }

  .nav-group {
    margin: 1.35rem 0;
  }

  .nav-group h3 {
    color: var(--text-secondary);
    text-transform: uppercase;
    font: 700 0.68rem var(--font-mono);
    letter-spacing: 0.08em;
    margin: 0 0 0.45rem;
  }

  .nav-group a {
    display: flex;
    align-items: center;
    min-height: 36px;
    padding: 0.4rem 0.7rem;
    margin: 0.15rem 0;
    border-radius: 6px;
    text-decoration: none;
    font-size: 0.86rem;
    line-height: 1.4;
    color: var(--text-secondary);
    transition:
      background-color 0.15s,
      color 0.15s;
  }

  .nav-group a:hover {
    background: var(--nav-hover);
    color: var(--text-primary);
  }

  .nav-group a.active {
    background: var(--accent-soft);
    color: var(--accent);
    font-weight: 600;
  }

  .source-link {
    display: inline-flex;
    align-items: center;
    min-height: 36px;
    color: var(--text-secondary);
    font-size: 0.78rem;
    margin-top: 0.5rem;
    text-decoration: none;
  }

  .source-link:hover {
    color: var(--accent);
    text-decoration: underline;
  }

  .no-results {
    color: var(--text-tertiary);
    font-size: 0.85rem;
  }

  .doc-article {
    min-width: 0;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: clamp(1.25rem, 3.5vw, 2.5rem);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.02);
  }

  .doc-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    color: var(--accent);
    text-transform: uppercase;
    font: 700 0.68rem var(--font-mono);
    letter-spacing: 0.08em;
    border-bottom: 1px solid var(--border);
    padding-bottom: 1rem;
    margin-bottom: 1.5rem;
  }

  .meta-group {
    background: var(--accent-soft);
    padding: 0.25rem 0.55rem;
    border-radius: 4px;
    color: var(--accent);
  }

  .meta-count {
    color: var(--text-secondary);
    font-variant-numeric: tabular-nums;
  }

  .inline-toc {
    display: none;
    margin-bottom: 1.5rem;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--bg);
    padding: 0.25rem 0.9rem;
  }

  .inline-toc summary {
    cursor: pointer;
    padding: 0.65rem 0;
    font-size: 0.84rem;
    font-weight: 600;
    color: var(--text-primary);
    list-style-position: inside;
  }

  .inline-toc nav {
    display: grid;
    padding: 0.25rem 0 0.75rem;
    border-top: 1px solid var(--border);
  }

  .inline-toc a {
    display: flex;
    align-items: center;
    min-height: 36px;
    color: var(--text-secondary);
    font-size: 0.82rem;
    text-decoration: none;
    padding: 0.25rem 0;
  }

  .inline-toc a:hover {
    color: var(--accent);
  }

  .inline-toc .subheading {
    padding-left: 0.85rem;
    color: var(--text-tertiary);
  }

  .prose {
    font-size: 0.96rem;
    line-height: 1.75;
    color: var(--text-primary);
    overflow-wrap: anywhere;
  }

  .prose :global(h1) {
    font-size: clamp(1.7rem, 3.8vw, 2.7rem);
    line-height: 1.15;
    letter-spacing: -0.035em;
    color: var(--text-primary);
    margin: 0 0 1.25rem;
    font-weight: 800;
    text-wrap: balance;
  }

  .prose :global(h2) {
    color: var(--text-primary);
    font-size: clamp(1.2rem, 2.5vw, 1.4rem);
    letter-spacing: -0.02em;
    margin: 2.1rem 0 0.85rem;
    line-height: 1.35;
    font-weight: 750;
    border-bottom: 1px solid var(--border);
    padding-bottom: 0.4rem;
  }

  .prose :global(h3),
  .prose :global(h4) {
    color: var(--text-primary);
    margin: 1.5rem 0 0.65rem;
    line-height: 1.4;
    font-weight: 700;
  }

  .prose :global(p) {
    color: var(--text-primary);
    margin: 1rem 0;
  }

  .prose :global(a) {
    color: var(--accent);
    text-underline-offset: 3px;
    text-decoration: underline;
  }

  .prose :global(a:hover) {
    color: var(--accent-hover);
  }

  .prose :global(strong) {
    color: var(--text-primary);
    font-weight: 650;
  }

  .prose :global(pre) {
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 1rem;
    overflow-x: auto;
    max-width: 100%;
    white-space: pre;
    font-size: 0.82rem;
    line-height: 1.6;
    color: var(--text-primary);
  }

  .prose :global(code) {
    font-family: var(--font-mono);
    font-size: 0.88em;
  }

  .prose :global(:not(pre) > code) {
    background: var(--accent-soft);
    color: var(--accent);
    border-radius: 4px;
    padding: 0.15em 0.4em;
    font-weight: 600;
  }

  .prose :global(.table-wrap) {
    width: 100%;
    max-width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    margin: 1.5rem 0;
    border: 1px solid var(--border);
    border-radius: 8px;
  }

  .prose :global(table) {
    display: table;
    width: 100%;
    min-width: 480px;
    border-collapse: collapse;
    font-size: 0.85rem;
    margin: 0;
  }

  .prose :global(th),
  .prose :global(td) {
    padding: 0.7rem 0.9rem;
    text-align: left;
    border-bottom: 1px solid var(--border);
    border-right: 1px solid var(--border);
  }

  .prose :global(th:last-child),
  .prose :global(td:last-child) {
    border-right: 0;
  }

  .prose :global(tr:last-child td) {
    border-bottom: 0;
  }

  .prose :global(th) {
    color: var(--text-primary);
    background: var(--bg);
    font-weight: 700;
  }

  .prose :global(tr:hover td) {
    background: var(--surface-hover);
  }

  .prose :global(blockquote) {
    margin: 1.25rem 0;
    padding: 0.65rem 1.15rem;
    border-left: 3px solid var(--accent);
    background: var(--accent-soft);
    color: var(--text-primary);
    border-radius: 0 6px 6px 0;
  }

  .prose :global(hr) {
    border: 0;
    border-top: 1px solid var(--border);
    margin: 2rem 0;
  }

  .prose :global(ul),
  .prose :global(ol) {
    padding-left: 1.35rem;
  }

  .prose :global(li) {
    margin: 0.35rem 0;
    color: var(--text-primary);
  }

  .doc-footer {
    margin-top: 2.5rem;
    border-top: 1px solid var(--border);
    padding-top: 1.25rem;
    color: var(--text-secondary);
    font-size: 0.78rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
  }

  .doc-footer a {
    color: var(--accent);
    text-decoration: none;
  }

  .doc-footer a:hover {
    color: var(--accent-hover);
    text-decoration: underline;
  }

  .toc {
    position: sticky;
    top: 1.5rem;
    border-left: 1px solid var(--border);
    padding-left: 1.25rem;
    min-width: 0;
  }

  .toc h2 {
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-secondary);
    margin: 0 0 0.85rem;
    font-weight: 700;
  }

  .toc a {
    display: block;
    color: var(--text-secondary);
    font-size: 0.76rem;
    text-decoration: none;
    line-height: 1.5;
    padding: 0.25rem 0;
    transition: color 0.15s;
  }

  .toc a:hover {
    color: var(--accent);
  }

  .toc .subheading {
    padding-left: 0.75rem;
    color: var(--text-tertiary);
  }

  .toc .subheading:hover {
    color: var(--accent);
  }

  @media (prefers-reduced-motion: reduce) {
    .mobile-nav-toggle svg,
    input,
    .nav-group a,
    .toc a {
      transition: none;
    }
  }

  @media (max-width: 1180px) {
    .docs-grid {
      grid-template-columns: 230px minmax(0, 1fr);
      gap: 2rem;
    }

    .toc {
      display: none;
    }

    .inline-toc {
      display: block;
    }
  }

  @media (max-width: 860px) {
    .docs-grid {
      grid-template-columns: 1fr;
      gap: 1.25rem;
    }

    .sidebar {
      position: static;
    }

    .mobile-nav-toggle {
      display: inline-flex;
    }

    .sidebar-nav-wrap {
      display: none;
      margin-top: 0.75rem;
      padding: 0.5rem 0.75rem 0.75rem;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      max-height: 55vh;
      overflow-y: auto;
    }

    .sidebar-nav-wrap.open {
      display: block;
    }

    .nav-group a {
      min-height: 44px;
    }
  }
</style>
