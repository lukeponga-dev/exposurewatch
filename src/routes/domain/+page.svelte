<script lang="ts">
  import DetailedExposureReport from "$lib/components/DetailedExposureReport.svelte";
  import SiteHeader from "$lib/components/SiteHeader.svelte";
  import { checkDomain } from "$lib/api/exposure";
  import type { Breach } from "$lib/types/exposure";

  let domainQuery = $state("");
  let domainLoading = $state(false);
  let domainError = $state("");
  let domainResult = $state<{ domain: string; isExposed: boolean; breaches: Breach[] } | null>(null);

  const sampleDomains = ["twitter.com", "123rf.com", "canva.com", "dropbox.com", "adobe.com"];

  async function handleDomainCheck(e: Event) {
    e.preventDefault();
    const clean = domainQuery.trim();
    if (!clean) return;
    domainLoading = true;
    domainError = "";
    domainResult = null;
    try {
      domainResult = await checkDomain(clean);
    } catch (err) {
      domainError = err instanceof Error ? err.message : "Unable to audit domain.";
    } finally {
      domainLoading = false;
    }
  }

  function useSample(dom: string) {
    domainQuery = dom;
    domainResult = null;
    domainError = "";
    domainLoading = true;
    checkDomain(dom)
      .then((res) => {
        domainResult = res;
      })
      .catch((err) => {
        domainError = err instanceof Error ? err.message : "Unable to audit domain.";
      })
      .finally(() => {
        domainLoading = false;
      });
  }
</script>

<svelte:head>
  <title>ExposureWatch — Domain Look Up</title>
  <meta name="description" content="Audit corporate domains and inspect associated breach records." />
</svelte:head>

<div class="page-shell">
  <SiteHeader />

  <main>
    <section class="hero" aria-labelledby="page-title">
      <div class="hero-copy">
        <div class="eyebrow-chip">
          <span>Page 2 · Domain Look Up</span>
        </div>
        <h1 id="page-title">
          Corporate domain security <span class="teal-accent">auditing.</span>
        </h1>
        <p class="lede">
          Investigate enterprise domains to identify recorded security breaches, impacted databases, and exposed data elements across your organization's footprint.
        </p>
        <div class="trust-grid" aria-label="Core features">
          <div class="trust-card">
            <strong>Domain Scope</strong>
            <span>Targeted company auditing</span>
          </div>
          <div class="trust-card">
            <strong>Incident Matching</strong>
            <span>Verified global breach mapping</span>
          </div>
          <div class="trust-card">
            <strong>Data Elements</strong>
            <span>Exposed schema identification</span>
          </div>
        </div>
      </div>

      <div class="hero-right">
        <section class="check-panel" aria-labelledby="check-heading">
          <div class="panel-heading">
            <div>
              <span class="section-label">Domain Audit</span>
              <h2 id="check-heading">Search domain records</h2>
            </div>
            <span class="shield-badge">v2.0 API</span>
          </div>

          <form onsubmit={handleDomainCheck} class="domain-form">
            <div class="input-wrap">
              <input
                type="text"
                bind:value={domainQuery}
                placeholder="e.g. adobe.com"
                required
                class="domain-input"
              />
            </div>
            <div class="samples-row">
              <span class="samples-label">Quick samples:</span>
              {#each sampleDomains as dom}
                <button type="button" class="sample-chip" onclick={() => useSample(dom)} disabled={domainLoading}>
                  {dom}
                </button>
              {/each}
            </div>
            <button type="submit" disabled={domainLoading || !domainQuery.trim()} class="submit-btn">
              {domainLoading ? 'Auditing Domain...' : 'Audit Domain'}
            </button>
          </form>
        </section>
      </div>
    </section>

    {#if domainLoading}
      <section class="message" aria-live="polite">
        <span class="spinner" aria-hidden="true"></span>
        <div class="message-text">
          <strong>Auditing Domain Incidents</strong>
          <span>Cross-referencing global breach repository…</span>
        </div>
      </section>
    {:else if domainError}
      <section class="message error" role="alert">
        <span class="message-code">NOTICE</span>
        <div class="message-text">
          <strong>Audit Incomplete</strong>
          <span>{domainError}</span>
        </div>
      </section>
    {:else if domainResult}
      <section class="results" aria-live="polite">
        <div class="result-header">
          <div class="result-header-left">
            <span class="section-label">Domain Audit Report</span>
            <div class="result-title-row">
              <h2>{domainResult.domain}</h2>
              <span class="security-chip {domainResult.isExposed ? 'high' : 'low'}">
                {domainResult.isExposed ? `${domainResult.breaches.length} Incidents Found` : 'No Incidents'}
              </span>
            </div>
          </div>
        </div>
        <DetailedExposureReport breaches={domainResult.breaches} pastes={[]} />
      </section>
    {/if}
  </main>

  <footer>
    <div class="footer-col">
      <span class="footer-brand">Exposure<span class="brand-accent">Watch</span></span>
      <span class="footer-desc">Domain Look Up powered by XposedOrNot.</span>
    </div>
    <div class="footer-center">
      <span>Private by design · No credentials or queries recorded</span>
    </div>
    <div class="footer-right">
      <span>Independent Security Intelligence</span>
    </div>
  </footer>
</div>

<style>
  :global(*) { box-sizing: border-box; }
  
  :global(:root) {
    color-scheme: light dark;
    --bg: #F2F2F0;
    --surface: #FFFFFF;
    --surface-hover: #E0F4F5;
    --text-primary: #2B2B2B;
    --text-secondary: #5A5A5A;
    --text-tertiary: #9C9C9C;
    --border: #D7D7D5;
    --accent: #006B73;
    --accent-hover: #00848D;
    --accent-soft: #E0F4F5;
    --accent-contrast: #FFFFFF;
    --status-success: #2F7F6D;
    --status-success-bg: #EAF4F1;
    --status-warning: #D9A441;
    --status-warning-bg: #FDF7EA;
    --status-error: #C94F4F;
    --status-error-bg: #FAEDED;
  }

  @media (prefers-color-scheme: dark) {
    :global(:root) {
      --bg: #121417;
      --surface: #1A1D21;
      --surface-hover: rgba(0, 163, 166, 0.14);
      --text-primary: #E8EAED;
      --text-secondary: #9FA6B2;
      --text-tertiary: #6C727D;
      --border: #2D3239;
      --accent: #00A3A6;
      --accent-hover: #21C1C4;
      --accent-soft: rgba(0, 163, 166, 0.15);
      --accent-contrast: #0E1217;
      --status-success: #34D399;
      --status-success-bg: rgba(52, 211, 153, 0.14);
      --status-warning: #FBBF24;
      --status-warning-bg: rgba(251, 191, 36, 0.14);
      --status-error: #F87171;
      --status-error-bg: rgba(248, 113, 113, 0.16);
    }
  }

  :global(html) { scroll-behavior: smooth; }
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

  :global(button), :global(input) { font: inherit; }

  .page-shell {
    min-height: 100vh;
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    background-color: var(--bg);
  }

  main, footer {
    width: min(1280px, calc(100% - clamp(1.5rem, 5vw, 4rem)));
    margin-inline: auto;
  }

  main {
    flex: 1;
    padding: clamp(1.5rem, 4vw, 3rem) 0 clamp(2.5rem, 6vw, 5rem);
    display: grid;
    gap: clamp(1.5rem, 3vw, 2.5rem);
    align-content: start;
  }

  .hero {
    min-height: 400px;
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(340px, 0.85fr);
    align-items: center;
    gap: clamp(2rem, 4vw, 3.5rem);
    padding: 0.5rem 0;
  }

  .hero-copy {
    display: grid;
    gap: 1.25rem;
    min-width: 0;
  }

  .eyebrow-chip {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    width: fit-content;
    padding: 0.28rem 0.65rem;
    border-radius: 4px;
    background: var(--accent-soft);
    color: var(--accent);
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-weight: 700;
  }

  h1 {
    max-width: 760px;
    margin: 0;
    font-size: clamp(2.1rem, 4.4vw, 3.8rem);
    line-height: 1.06;
    letter-spacing: -0.04em;
    font-weight: 800;
    color: var(--text-primary);
    text-wrap: balance;
  }

  .teal-accent {
    color: var(--accent);
    font-style: normal;
  }

  .lede {
    max-width: 580px;
    margin: 0;
    color: var(--text-secondary);
    font-size: clamp(0.95rem, 1.5vw, 1.05rem);
    line-height: 1.6;
  }

  .trust-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.75rem;
    margin-top: 0.5rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--border);
  }

  .trust-card {
    display: grid;
    gap: 0.25rem;
    padding: 0.8rem 0.9rem;
    border-radius: 8px;
    background: var(--surface);
    border: 1px solid var(--border);
    min-width: 0;
  }
  .trust-card strong {
    color: var(--text-primary);
    font-size: 0.84rem;
    font-weight: 650;
  }
  .trust-card span {
    color: var(--text-secondary);
    font-size: 0.76rem;
    line-height: 1.4;
  }

  .hero-right {
    position: relative;
    min-width: 0;
  }

  .check-panel {
    padding: clamp(1.25rem, 3vw, 2.25rem);
    border: 1px solid var(--border);
    border-radius: 12px;
    background: var(--surface);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.02);
  }

  .panel-heading {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.75rem 1rem;
    margin-bottom: 1.35rem;
  }

  .section-label {
    margin: 0;
    color: var(--accent);
    text-transform: uppercase;
    font: 700 0.7rem/1.2 ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    letter-spacing: 0.1em;
  }

  .panel-heading h2 {
    margin: 0.25rem 0 0;
    font-size: clamp(1.15rem, 2vw, 1.25rem);
    letter-spacing: -0.02em;
    font-weight: 750;
    color: var(--text-primary);
  }

  .shield-badge {
    font-family: ui-monospace, monospace;
    font-size: 0.68rem;
    color: var(--accent);
    background: var(--accent-soft);
    padding: 0.2rem 0.55rem;
    border-radius: 4px;
    font-weight: 600;
    white-space: nowrap;
  }

  .domain-form {
    display: grid;
    gap: 1rem;
  }

  .domain-input {
    width: 100%;
    min-height: 50px;
    padding: 0 1rem;
    border: 1px solid var(--border);
    border-radius: 8px;
    font-family: inherit;
    font-size: 1rem;
    background: var(--bg);
    color: var(--text-primary);
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
  }
  .domain-input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(0, 107, 115, 0.2);
  }

  .samples-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.4rem;
  }
  .samples-label {
    font-size: 0.75rem;
    color: var(--text-secondary);
  }
  .sample-chip {
    font-family: ui-monospace, monospace;
    font-size: 0.7rem;
    background: var(--bg);
    border: 1px solid var(--border);
    color: var(--text-secondary);
    padding: 0.15rem 0.5rem;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.15s;
  }
  .sample-chip:hover {
    background: var(--accent-soft);
    color: var(--accent);
    border-color: var(--accent);
  }

  .submit-btn {
    min-height: 50px;
    padding: 0.75rem 1.25rem;
    border: none;
    border-radius: 8px;
    background: var(--accent);
    color: var(--accent-contrast);
    cursor: pointer;
    font-family: inherit;
    font-size: 0.95rem;
    font-weight: 600;
    transition: background-color 0.15s;
  }
  .submit-btn:not(:disabled):hover { background: var(--accent-hover); }
  .submit-btn:disabled {
    background: var(--border);
    color: var(--text-tertiary);
    cursor: not-allowed;
  }

  .message {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: clamp(1rem, 2.5vw, 1.25rem) clamp(1.1rem, 3vw, 1.5rem);
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--surface);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
  }

  .message-text {
    display: grid;
    gap: 0.2rem;
    min-width: 0;
  }
  .message-text strong {
    font-size: 0.92rem;
    color: var(--text-primary);
  }
  .message-text span {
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

  .error {
    border-color: rgba(201, 79, 79, 0.35);
    background: var(--status-error-bg);
  }
  .message-code {
    font: 700 0.68rem ui-monospace, SFMono-Regular, Menlo, monospace;
    letter-spacing: 0.08em;
    color: var(--status-error);
    background: var(--surface);
    border: 1px solid var(--status-error);
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    flex-shrink: 0;
  }

  .results {
    padding: clamp(1.15rem, 3vw, 2.25rem);
    border: 1px solid var(--border);
    border-radius: 12px;
    background: var(--surface);
    box-shadow: 0 2px 14px rgba(0, 0, 0, 0.03);
    display: grid;
    gap: clamp(1.25rem, 2.5vw, 1.75rem);
    min-width: 0;
  }

  .result-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem 1.5rem;
    padding-bottom: 1.25rem;
    border-bottom: 1px solid var(--border);
    flex-wrap: wrap;
  }

  .result-header-left {
    display: grid;
    gap: 0.35rem;
    min-width: 0;
  }

  .result-title-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .result-title-row h2 {
    margin: 0;
    font-size: clamp(1.15rem, 2.8vw, 1.5rem);
    font-weight: 750;
    letter-spacing: -0.03em;
    color: var(--text-primary);
    overflow-wrap: anywhere;
  }

  .security-chip {
    font-family: ui-monospace, monospace;
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    padding: 0.25rem 0.65rem;
    border-radius: 999px;
    white-space: nowrap;
  }

  .security-chip.high {
    color: var(--status-error);
    background: var(--status-error-bg);
  }

  .security-chip.low {
    color: var(--status-success);
    background: var(--status-success-bg);
  }

  footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem 1.5rem;
    padding: 2rem 0 2.75rem;
    border-top: 1px solid var(--border);
    color: var(--text-secondary);
    font-size: 0.78rem;
    flex-wrap: wrap;
  }

  .footer-brand {
    font-weight: 750;
    color: var(--text-primary);
    font-size: 0.95rem;
  }
  .footer-desc {
    display: block;
    margin-top: 0.15rem;
    font-size: 0.74rem;
    color: var(--text-secondary);
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  @media (max-width: 960px) {
    .hero {
      min-height: auto;
      grid-template-columns: 1fr;
      gap: 2rem;
    }
  }

  @media (max-width: 640px) {
    .trust-grid {
      grid-template-columns: 1fr;
      gap: 0.6rem;
      padding-top: 1.25rem;
    }
    footer {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.75rem;
    }
  }
</style>
