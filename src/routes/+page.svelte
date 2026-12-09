<script lang="ts">
  import EmailCheckForm from "$lib/components/scanner/EmailCheckForm.svelte";
  import ScoreCard from "$lib/components/scanner/ScoreCard.svelte";
  import BreachReport from "$lib/components/scanner/BreachReport.svelte";
  import StatusNotice from "$lib/components/ui/StatusNotice.svelte";
  import { checkExposure } from "$lib/api/exposure";
  import type { ExposureResult } from "$lib/types/exposure";

  let result = $state<ExposureResult | null>(null);
  let loading = $state(false);
  let error = $state("");

  async function handleCheck(email: string) {
    loading = true;
    error = "";
    result = null;
    try {
      result = await checkExposure(email);
    } catch (err) {
      error =
        err instanceof Error ? err.message : "Unable to check this email.";
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head>
  <title>ExposureWatch — Email Breach Scanner</title>
  <meta
    name="description"
    content="Instant email breach lookup with risk scorecards and detailed breach breakdowns."
  />
</svelte:head>

<main class="container page-main">
  <section class="scanner-hero" aria-labelledby="page-title">
    <div class="scanner-hero-copy">
      <div class="eyebrow-chip">
        <span>Email Exposure Scan</span>
      </div>
      <h1 id="page-title" class="hero-title">
        Instant email breach <span class="accent-text">intelligence.</span>
      </h1>
      <p class="hero-lede">
        Scan any email address against verified data breaches and paste dumps.
        Review risk scores, password exposure metrics, and incident timelines.
      </p>
      <div class="trust-grid" aria-label="Capabilities">
        <div class="trust-card">
          <strong>Server Proxy</strong>
          <span>Normalized lookup with 15m cache</span>
        </div>
        <div class="trust-card">
          <strong>Risk Scorecard</strong>
          <span>Transparent 0–100 threat index</span>
        </div>
        <div class="trust-card">
          <strong>Detailed Breakdowns</strong>
          <span>Exposed data classes &amp; paste leaks</span>
        </div>
      </div>
    </div>

    <section class="check-panel" aria-labelledby="check-heading">
      <div class="panel-heading">
        <div>
          <span class="section-label">Email Lookup</span>
          <h2 id="check-heading">Check an email address</h2>
        </div>
      </div>
      <EmailCheckForm onCheck={handleCheck} disabled={loading} />
    </section>
  </section>

  {#if loading}
    <StatusNotice
      variant="loading"
      title="Scanning Known Records"
      message="Cross-referencing verified breach databases and paste repositories…"
    />
  {:else if error}
    <StatusNotice variant="error" title="Scan Incomplete" message={error} />
  {:else if result}
    <section
      class="results-section"
      aria-live="polite"
      aria-label="Exposure report"
    >
      <div class="result-header">
        <div class="result-header-left">
          <span class="section-label">Exposure Report</span>
          <div class="result-title-row">
            <h2>{result.email}</h2>
            <span class="security-chip {result.level.toLowerCase()}">
              {result.level} Risk
            </span>
          </div>
        </div>
        <div class="record-count-badge">
          <strong>{result.breaches.length}</strong>
          <span>
            {result.breaches.length === 1
              ? "Breach Incident"
              : "Breach Incidents"}
          </span>
        </div>
      </div>

      {#if result.breaches.length > 0}
        <div class="advisory-banner {result.level.toLowerCase()}">
          <div class="advisory-icon" aria-hidden="true">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <div class="advisory-text">
            <strong>Recommended Action:</strong>
            {#if result.score >= 70}
              Elevated threat level. Rotate passwords across impacted services
              and enable multi-factor authentication.
            {:else if result.score >= 40}
              Moderate exposure identified. Review shared passwords and audit
              linked accounts.
            {:else}
              Minor exposure found. Maintain standard credential hygiene.
            {/if}
          </div>
        </div>
      {/if}

      <div class="result-grid">
        <ScoreCard score={result.score} level={result.level} />
        <BreachReport
          mode="email"
          breaches={result.breaches}
          pastes={result.pastes}
          analytics={result.analytics}
        />
      </div>
    </section>
  {/if}
</main>

<style>
  .record-count-badge {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-secondary);
  }

  .record-count-badge strong {
    font-size: 1.5rem;
    font-weight: 800;
    color: var(--text-primary);
    line-height: 1;
  }

  .advisory-banner {
    display: flex;
    align-items: flex-start;
    gap: 0.85rem;
    padding: 1rem 1.15rem;
    border-radius: 8px;
    background: var(--surface);
    border: 1px solid var(--border);
  }

  .advisory-banner.critical,
  .advisory-banner.high {
    border-color: rgba(201, 79, 79, 0.35);
    background: var(--status-error-bg);
    color: var(--status-error);
  }

  .advisory-banner.medium {
    border-color: rgba(217, 164, 65, 0.35);
    background: var(--status-warning-bg);
    color: var(--status-warning);
  }

  .advisory-banner.low {
    border-color: rgba(47, 127, 109, 0.35);
    background: var(--status-success-bg);
    color: var(--status-success);
  }

  .advisory-icon {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    margin-top: 0.1rem;
  }

  .advisory-text {
    font-size: 0.85rem;
    line-height: 1.5;
    color: var(--text-primary);
  }

  .advisory-text strong {
    margin-right: 0.35rem;
  }

  .result-grid {
    display: grid;
    grid-template-columns: minmax(280px, 340px) minmax(0, 1fr);
    gap: clamp(1.25rem, 2.5vw, 1.75rem);
    align-items: stretch;
  }

  @media (max-width: 960px) {
    .result-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 640px) {
    .record-count-badge {
      align-items: flex-start;
    }
  }
</style>
