<script lang="ts">
  import { page } from "$app/state";
</script>

<svelte:head>
  <title>{page.status} — ExposureWatch</title>
</svelte:head>

<main class="container error-main">
  <section class="error-card" role="alert">
    <span class="status-code">HTTP {page.status}</span>
    <h1>{page.status === 404 ? "Page not found" : "Something went wrong"}</h1>
    <p>{page.error?.message || "The requested resource could not be loaded."}</p>
    <div class="actions">
      <a class="primary-btn" href="/">Back to Email Scanner</a>
      <a class="secondary-btn" href="/docs">Browse Documentation</a>
    </div>
  </section>
</main>

<style>
  .error-main {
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
    font: 700 0.72rem var(--font-mono);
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
    transition:
      background-color 0.15s,
      border-color 0.15s,
      color 0.15s;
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
</style>
