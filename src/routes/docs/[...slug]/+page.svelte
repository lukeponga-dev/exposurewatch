<script lang="ts">
  import type { PageData } from "./$types";
  let { data }: { data: PageData } = $props();
  let query = $state("");
  let navOpen = $state(false);
  const filtered = $derived(
    data.documents.filter((doc) => doc.title.toLowerCase().includes(query.toLowerCase()))
  );
  const isNavExpanded = $derived(navOpen || query.trim().length > 0);
</script>

<svelte:head>
  <title>{data.document.title} — ExposureWatch Docs</title>
  <meta name="description" content={`ExposureWatch documentation: ${data.document.title}`} />
</svelte:head>

<div class="docs-shell">
  <header class="site-header">
    <a class="brand" href="/" aria-label="ExposureWatch home">
      <span class="brand-mark" aria-hidden="true">E</span>
      <span class="brand-name">Exposure<span class="brand-accent">Watch</span></span>
    </a>
    <nav class="header-nav" aria-label="Main navigation">
      <a class="nav-link" href="/">Email Checker</a>
      <a class="nav-link active" href="/docs" aria-current="page">Documentation</a>
    </nav>
  </header>

  <div class="docs-grid">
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
            <polyline points="6 9 12 15 18 9"></polyline>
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

      <div id="docs-sidebar-nav" class="sidebar-nav-wrap" class:open={isNavExpanded}>
        <nav aria-label="Documentation">
          {#each data.groups as group}
            {#if filtered.some((doc) => doc.group === group)}
              <div class="nav-group">
                <h3>{group}</h3>
                {#each filtered.filter((doc) => doc.group === group) as doc}
                  <a
                    href={`/docs/${doc.slug}`}
                    class:active={doc.slug === data.document.slug}
                    aria-current={doc.slug === data.document.slug ? "page" : undefined}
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

    <main id="doc-content">
      <div class="doc-meta">
        <span class="meta-group">{data.document.group}</span>
        <span class="meta-count">{data.documents.length} documents</span>
      </div>

      {#if data.headings.length > 0}
        <details class="inline-toc">
          <summary>On this page ({data.headings.length})</summary>
          <nav aria-label="On this page">
            {#each data.headings as heading}
              <a href={`#${heading.id}`} class:subheading={heading.level === 3}>{heading.text}</a>
            {/each}
          </nav>
        </details>
      {/if}

      <article class="prose">
        {@html data.html}
      </article>
      <footer>
        <span>Docs are built from the repository Markdown files.</span>
        <a
          href={`https://github.com/lukeponga-dev/exposurewatch/blob/main${data.document.path}`}
          target="_blank"
          rel="noreferrer"
        >
          View this page’s source
        </a>
      </footer>
    </main>

    <aside class="toc">
      <nav aria-label="On this page">
        <h2>On this page</h2>
        {#each data.headings as heading}
          <a href={`#${heading.id}`} class:subheading={heading.level === 3}>{heading.text}</a>
        {/each}
      </nav>
    </aside>
  </div>
</div>

<style>
  :global(*) { box-sizing: border-box; }
  :global(html) { scroll-behavior: smooth; scroll-padding-top: 90px; }

  :global(:root) {
    color-scheme: light dark;
    --bg: #F2F2F0;
    --surface: #FFFFFF;
    --surface-hover: #E0F4F5;
    --nav-hover: #EBEBE6;

    --text-primary: #2B2B2B;
    --text-secondary: #5A5A5A;
    --text-tertiary: #9C9C9C;

    --border: #D7D7D5;

    --accent: #006B73;
    --accent-hover: #00848D;
    --accent-soft: #E0F4F5;
    --accent-contrast: #FFFFFF;
  }

  @media (prefers-color-scheme: dark) {
    :global(:root) {
      --bg: #121417;
      --surface: #1A1D21;
      --surface-hover: rgba(0, 163, 166, 0.14);
      --nav-hover: #252930;

      --text-primary: #E8EAED;
      --text-secondary: #9FA6B2;
      --text-tertiary: #6C727D;

      --border: #2D3239;

      --accent: #00A3A6;
      --accent-hover: #21C1C4;
      --accent-soft: rgba(0, 163, 166, 0.15);
      --accent-contrast: #0E1217;
    }
  }

  :global(body) {
    margin: 0;
    min-width: 320px;
    overflow-x: hidden;
    background: var(--bg);
    color: var(--text-primary);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
    transition: background-color 0.2s, color 0.2s;
  }
  .docs-shell {
    min-height: 100vh;
    min-height: 100dvh;
    background-color: var(--bg);
    transition: background-color 0.2s;
  }
  .site-header {
    width: min(1440px, calc(100% - clamp(1.5rem, 5vw, 4rem)));
    margin-inline: auto;
    min-height: 68px;
    padding-block: 0.75rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    background: var(--bg);
    border-bottom: 1px solid var(--border);
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    color: var(--text-primary);
    font-weight: 700;
    text-decoration: none;
    font-size: clamp(1rem, 2.5vw, 1.15rem);
    letter-spacing: -0.02em;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .brand-mark {
    display: grid;
    place-items: center;
    width: 2.1rem;
    height: 2.1rem;
    border-radius: 6px;
    background: var(--accent);
    color: var(--accent-contrast);
    font-size: 0.95rem;
    font-weight: 800;
  }
  .brand-name {
    color: var(--text-primary);
  }
  .brand-accent {
    color: var(--accent);
  }
  .header-nav {
    display: flex;
    align-items: center;
    gap: clamp(0.75rem, 2.5vw, 1.5rem);
    flex-shrink: 0;
  }
  .nav-link {
    display: inline-flex;
    align-items: center;
    min-height: 40px;
    font-size: 0.875rem;
    color: var(--text-secondary);
    text-decoration: none;
    font-weight: 500;
    white-space: nowrap;
    transition: color 0.15s;
  }
  .nav-link:hover {
    color: var(--accent-hover);
  }
  .nav-link.active {
    color: var(--accent);
    font-weight: 600;
  }
  .nav-link:focus-visible, .brand:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 4px;
    border-radius: 4px;
  }

  .docs-grid {
    display: grid;
    grid-template-columns: 240px minmax(0, 820px) 200px;
    gap: clamp(1.5rem, 3vw, 3rem);
    width: min(1440px, calc(100% - clamp(1.5rem, 5vw, 4rem)));
    margin-inline: auto;
    padding: clamp(1.25rem, 3vw, 2.5rem) 0 clamp(2.5rem, 5vw, 4rem);
  }
  .sidebar {
    align-self: start;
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
    font: 700 0.7rem ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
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
    font: inherit;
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
    font: inherit;
    font-size: 1rem;
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s, background-color 0.15s;
  }
  input::placeholder {
    color: var(--text-tertiary);
  }
  input:hover {
    border-color: var(--accent);
  }
  input:focus-visible, input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(0, 107, 115, 0.2);
  }
  .nav-group {
    margin: 1.35rem 0;
  }
  .nav-group h3 {
    color: var(--text-secondary);
    text-transform: uppercase;
    font: 700 0.68rem ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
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
    transition: background-color 0.15s, color 0.15s;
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

  main {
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
    font: 700 0.68rem ui-monospace, monospace;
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
  .prose :global(h3), .prose :global(h4) {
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
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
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
  .prose :global(th), .prose :global(td) {
    padding: 0.7rem 0.9rem;
    text-align: left;
    border-bottom: 1px solid var(--border);
    border-right: 1px solid var(--border);
  }
  .prose :global(th:last-child), .prose :global(td:last-child) {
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
  .prose :global(ul), .prose :global(ol) {
    padding-left: 1.35rem;
  }
  .prose :global(li) {
    margin: 0.35rem 0;
    color: var(--text-primary);
  }
  footer {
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
  footer a {
    color: var(--accent);
    text-decoration: none;
  }
  footer a:hover {
    color: var(--accent-hover);
    text-decoration: underline;
  }

  .toc {
    position: sticky;
    top: 1.5rem;
    align-self: start;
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
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  @media (prefers-reduced-motion: reduce) {
    :global(html) { scroll-behavior: auto; }
    :global(body), .docs-shell, .nav-link, .mobile-nav-toggle svg, input, .nav-group a, .toc a {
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

  @media (max-width: 640px) {
    .site-header {
      min-height: 62px;
    }
    .nav-link {
      min-height: 44px;
      font-size: 0.82rem;
    }
  }

  @media (max-width: 400px) {
    .site-header {
      flex-wrap: wrap;
      gap: 0.4rem 1rem;
    }
    .header-nav {
      width: 100%;
      justify-content: flex-start;
      border-top: 1px solid var(--border);
      padding-top: 0.25rem;
    }
  }
</style>
