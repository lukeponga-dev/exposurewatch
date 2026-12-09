<script lang="ts">
  import { page } from "$app/state";
</script>

<svelte:head>
  <title>{page.status} — ExposureWatch</title>
</svelte:head>

<div class="error-shell">
  <header class="site-header">
    <a class="brand" href="/" aria-label="ExposureWatch home">
      <span class="brand-mark" aria-hidden="true">E</span>
      <span class="brand-name">Exposure<span class="brand-accent">Watch</span></span>
    </a>
    <nav aria-label="Main navigation">
      <a href="/">Email checker</a>
      <a href="/docs">Documentation</a>
    </nav>
  </header>

  <main>
    <section class="error-card" role="alert">
      <span class="status-code">HTTP {page.status}</span>
      <h1>{page.status === 404 ? "Page not found" : "Something went wrong"}</h1>
      <p>{page.error?.message || "The requested resource could not be loaded."}</p>
      <div class="actions">
        <a class="primary-btn" href="/">Back to Email Checker</a>
        <a class="secondary-btn" href="/docs">Browse Documentation</a>
      </div>
    </section>
  </main>
</div>

<style>
  :global(*) {
    box-sizing: border-box;
  }

  :global(:root) {
    color-scheme: light dark;
    --bg: #f2f2f0;
    --surface: #ffffff;
    --text-primary: #2b2b2b;
    --text-secondary: #5a5a5a;
    --border: #d7d7d5;
    --accent: #006b73;
    --accent-hover: #00848d;
    --accent-soft: #e0f4f5;
    --accent-contrast: #ffffff;
    --status-error: #c94f4f;
    --status-error-bg: #faeded;
  }

  @media (prefers-color-scheme: dark) {
    :global(:root) {
      --bg: #121417;
      --surface: #1a1d21;
      --text-primary: #e8eaed;
      --text-secondary: #9fa6b2;
      --border: #2d3239;
      --accent: #00a3a6;
      --accent-hover: #21c1c4;
      --accent-soft: rgba(0, 163, 166, 0.15);
      --accent-contrast: #0e1217;
      --status-error: #f87171;
      --status-error-bg: rgba(248, 113, 113, 0.16);
    }
  }

  :global(body) {
    margin: 0;
    background: var(--bg);
    color: var(--text-primary);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .error-shell {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--bg);
  }

  .site-header,
  main {
    width: min(1280px, calc(100% - clamp(1.5rem, 5vw, 4rem)));
    margin-inline: auto;
  }

  .site-header {
    min-height: 68px;
    padding-block: 0.75rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    border-bottom: 1px solid var(--border);
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    text-decoration: none;
    color: var(--text-primary);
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
    font-size: clamp(1rem, 2.5vw, 1.15rem);
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  .brand-accent {
    color: var(--accent);
  }

  header nav {
    display: flex;
    gap: clamp(0.75rem, 2.5vw, 1.5rem);
    flex-shrink: 0;
  }

  header nav a {
    display: inline-flex;
    align-items: center;
    min-height: 40px;
    font-size: 0.875rem;
    color: var(--text-secondary);
    text-decoration: none;
    font-weight: 500;
    white-space: nowrap;
  }

  header nav a:hover {
    color: var(--accent-hover);
  }

  main {
    flex: 1;
    display: grid;
    place-items: center;
    padding: clamp(1.5rem, 4vw, 3rem) 0;
  }

  .error-card {
    width: min(540px, 100%);
    padding: clamp(1.35rem, 3.5vw, 2.5rem);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 12px;
    display: grid;
    gap: 1rem;
  }

  .status-code {
    width: fit-content;
    font: 700 0.72rem ui-monospace, SFMono-Regular, Menlo, monospace;
    letter-spacing: 0.08em;
    color: var(--status-error);
    background: var(--status-error-bg);
    padding: 0.28rem 0.65rem;
    border-radius: 4px;
  }

  h1 {
    margin: 0;
    font-size: clamp(1.4rem, 3vw, 1.75rem);
    letter-spacing: -0.03em;
    color: var(--text-primary);
    text-wrap: balance;
  }

  p {
    margin: 0;
    color: var(--text-secondary);
    line-height: 1.6;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 0.5rem;
  }

  .primary-btn,
  .secondary-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 0.65rem 1.15rem;
    border-radius: 8px;
    font-size: 0.88rem;
    font-weight: 600;
    text-decoration: none;
    white-space: nowrap;
    transition: background-color 0.15s, border-color 0.15s, color 0.15s;
  }

  .primary-btn {
    background: var(--accent);
    color: var(--accent-contrast);
  }

  .primary-btn:hover {
    background: var(--accent-hover);
  }

  .secondary-btn {
    background: transparent;
    color: var(--accent);
    border: 1px solid var(--accent);
  }

  .secondary-btn:hover {
    background: var(--accent-soft);
    color: var(--accent-hover);
    border-color: var(--accent-hover);
  }

  @media (max-width: 480px) {
    .actions {
      flex-direction: column;
    }
    .primary-btn,
    .secondary-btn {
      width: 100%;
    }
  }

  @media (max-width: 400px) {
    .site-header {
      flex-wrap: wrap;
      gap: 0.4rem 1rem;
    }
    header nav {
      width: 100%;
      border-top: 1px solid var(--border);
      padding-top: 0.25rem;
    }
  }
</style>
