<script lang="ts">
  interface Props {
    variant: "loading" | "error";
    title: string;
    message: string;
  }

  let { variant, title, message }: Props = $props();
</script>

{#if variant === "loading"}
  <section class="notice" aria-live="polite">
    <span class="spinner" aria-hidden="true"></span>
    <div class="notice-text">
      <strong>{title}</strong>
      <span>{message}</span>
    </div>
  </section>
{:else}
  <section class="notice error" role="alert">
    <span class="notice-code">NOTICE</span>
    <div class="notice-text">
      <strong>{title}</strong>
      <span>{message}</span>
    </div>
  </section>
{/if}

<style>
  .notice {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: clamp(1rem, 2.5vw, 1.25rem) clamp(1.1rem, 3vw, 1.5rem);
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--surface);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
  }

  .notice.error {
    border-color: rgba(201, 79, 79, 0.35);
    background: var(--status-error-bg);
  }

  .notice-text {
    display: grid;
    gap: 0.2rem;
    min-width: 0;
  }

  .notice-text strong {
    font-size: 0.92rem;
    color: var(--text-primary);
  }

  .notice-text span {
    color: var(--text-secondary);
    font-size: 0.82rem;
    overflow-wrap: anywhere;
  }

  .spinner {
    width: 1.3rem;
    height: 1.3rem;
    flex-shrink: 0;
    border: 2px solid var(--border);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  .notice-code {
    font: 700 0.68rem var(--font-mono);
    letter-spacing: 0.08em;
    color: var(--status-error);
    background: var(--surface);
    border: 1px solid var(--status-error);
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    flex-shrink: 0;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation: none;
    }
  }
</style>
