<script lang="ts">
  import { onMount } from "svelte";
  import { checkSystemStatus } from "$lib/api/exposure";
  import type { SystemStatusReport } from "$lib/types/exposure";

  let checking = $state(false);
  let lastChecked = $state("—");
  let healthOk = $state(true);
  let healthLatency = $state<number | null>(null);
  let report = $state<SystemStatusReport | null>(null);

  const allOperational = $derived(
    healthOk && (report ? report.upstreamOk : false),
  );

  async function refreshStatus() {
    checking = true;
    try {
      const res = await checkSystemStatus();
      healthOk = res.healthOk;
      healthLatency = res.healthLatencyMs;
      report = res.report;
      lastChecked = new Date().toLocaleTimeString();
    } finally {
      checking = false;
    }
  }

  onMount(() => {
    refreshStatus();
  });
</script>

<svelte:head>
  <title>ExposureWatch — API Status</title>
  <meta
    name="description"
    content="Live operational status of internal health checks and upstream XposedOrNot connectivity."
  />
</svelte:head>

<main class="container page-main">
  <section class="status-section" aria-labelledby="page-title">
    <div class="status-top">
      <div>
        <div class="eyebrow-chip">
          <span>Service Telemetry</span>
        </div>
        <h1 id="page-title" class="hero-title status-title">
          System Health &amp; API Status
        </h1>
        <p class="hero-lede">
          Live diagnostics for the internal <code>/health</code> probe and
          server-side XposedOrNot upstream connectivity.
        </p>
      </div>
      <button
        type="button"
        class="refresh-btn"
        onclick={refreshStatus}
        disabled={checking}
      >
        {checking ? "Checking…" : "Refresh Status"}
      </button>
    </div>

    <div
      class="status-banner"
      class:operational={allOperational}
      class:degraded={!allOperational && !checking}
    >
      <span class="status-dot" aria-hidden="true"></span>
      <div class="status-banner-text">
        <strong>
          {#if checking && !report}
            Checking Connectivity…
          {:else if allOperational}
            All Systems Operational
          {:else}
            Degraded Connectivity
          {/if}
        </strong>
        <span>
          Last checked at {lastChecked} · 15-minute lookup cache &amp; 1h
          metadata cache active
        </span>
      </div>
    </div>

    <div class="metrics-grid">
      <div class="metric-card">
        <span class="metric-title">App Health (/health)</span>
        <strong class="metric-value {healthOk ? 'text-green' : 'text-red'}">
          {healthOk ? "UP" : "DOWN"}
        </strong>
        <span class="metric-sub">
          Response latency: {healthLatency !== null
            ? `${healthLatency}ms`
            : "—"}
        </span>
      </div>

      <div class="metric-card">
        <span class="metric-title">Upstream Provider</span>
        <strong
          class="metric-value {report?.upstreamOk
            ? 'text-green'
            : report
              ? 'text-red'
              : ''}"
        >
          {#if !report}
            Checking…
          {:else if report.upstreamOk}
            Reachable
          {:else}
            Unreachable
          {/if}
        </strong>
        <span class="metric-sub">
          Latency: {report?.upstreamLatencyMs !== null &&
          report?.upstreamLatencyMs !== undefined
            ? `${report.upstreamLatencyMs}ms`
            : "—"}
          {#if report?.upstreamStatusCode}
            · HTTP {report.upstreamStatusCode}
          {/if}
        </span>
      </div>

      <div class="metric-card">
        <span class="metric-title">Server Rate Spacing</span>
        <strong class="metric-value">1,050ms</strong>
        <span class="metric-sub">Minimum interval between upstream calls</span>
      </div>
    </div>

    {#if report}
      <div class="endpoints-section">
        <h2 class="section-title">Monitored Endpoints</h2>
        <div class="endpoints-list">
          {#each report.endpoints as endpoint}
            <div class="endpoint-item">
              <div class="endpoint-info">
                <span class="method {endpoint.method.toLowerCase()}">
                  {endpoint.method}
                </span>
                <code class="endpoint-path">{endpoint.path}</code>
                <span class="endpoint-desc">{endpoint.description}</span>
              </div>
              <span
                class="badge {endpoint.operational ? 'operational' : 'error'}"
              >
                {endpoint.operational ? "Operational" : "Degraded"}
              </span>
            </div>
          {/each}
        </div>
      </div>
    {/if}
  </section>
</main>

<style>
  .status-section {
    display: grid;
    gap: 1.5rem;
  }

  .status-top {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
  }

  .status-title {
    font-size: clamp(2rem, 4vw, 3rem);
    margin-top: 0.75rem;
  }

  .hero-lede {
    margin-top: 0.5rem;
  }

  .hero-lede code {
    font-family: var(--font-mono);
    font-size: 0.9em;
    background: var(--accent-soft);
    color: var(--accent);
    padding: 0.1rem 0.35rem;
    border-radius: 4px;
  }

  .refresh-btn {
    min-height: 42px;
    padding: 0.5rem 1.1rem;
    border-radius: 8px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text-primary);
    font-weight: 600;
    cursor: pointer;
    transition:
      border-color 0.15s,
      color 0.15s;
  }

  .refresh-btn:hover:not(:disabled) {
    border-color: var(--accent);
    color: var(--accent);
  }

  .refresh-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .status-banner {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1.25rem 1.5rem;
    border-radius: 12px;
    border: 1px solid var(--border);
    background: var(--surface);
  }

  .status-banner.operational {
    border-color: rgba(52, 211, 153, 0.35);
    background: var(--status-success-bg);
  }

  .status-banner.degraded {
    border-color: rgba(201, 79, 79, 0.35);
    background: var(--status-error-bg);
  }

  .status-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--accent);
    flex-shrink: 0;
  }

  .status-banner.operational .status-dot {
    background: var(--status-success);
    box-shadow: 0 0 0 4px rgba(52, 211, 153, 0.2);
  }

  .status-banner.degraded .status-dot {
    background: var(--status-error);
    box-shadow: 0 0 0 4px rgba(201, 79, 79, 0.2);
  }

  .status-banner-text {
    display: grid;
    gap: 0.2rem;
  }

  .status-banner-text strong {
    font-size: 0.95rem;
    color: var(--text-primary);
  }

  .status-banner.operational .status-banner-text strong {
    color: var(--status-success);
  }

  .status-banner.degraded .status-banner-text strong {
    color: var(--status-error);
  }

  .status-banner-text span {
    font-size: 0.8rem;
    color: var(--text-secondary);
  }

  .metrics-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 1rem;
  }

  .metric-card {
    padding: 1.25rem 1.5rem;
    border-radius: 12px;
    background: var(--surface);
    border: 1px solid var(--border);
    display: grid;
    gap: 0.35rem;
  }

  .metric-title {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-secondary);
  }

  .metric-value {
    font-size: 1.75rem;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }

  .text-green {
    color: var(--status-success);
  }

  .text-red {
    color: var(--status-error);
  }

  .metric-sub {
    font-size: 0.78rem;
    color: var(--text-secondary);
  }

  .endpoints-section {
    display: grid;
    gap: 1rem;
    margin-top: 0.5rem;
  }

  .section-title {
    margin: 0;
    font-size: 1.2rem;
    font-weight: 750;
    color: var(--text-primary);
  }

  .endpoints-list {
    display: grid;
    gap: 0.75rem;
  }

  .endpoint-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 1rem 1.25rem;
    border-radius: 10px;
    background: var(--surface);
    border: 1px solid var(--border);
    flex-wrap: wrap;
  }

  .endpoint-info {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
    min-width: 0;
  }

  .method {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    font-weight: 700;
    padding: 0.2rem 0.5rem;
    border-radius: 4px;
  }

  .method.get {
    color: #2563eb;
    background: rgba(37, 99, 235, 0.12);
  }

  .method.post {
    color: #059669;
    background: rgba(5, 150, 105, 0.12);
  }

  .endpoint-path {
    font-family: var(--font-mono);
    font-size: 0.85rem;
    color: var(--text-primary);
  }

  .endpoint-desc {
    font-size: 0.8rem;
    color: var(--text-secondary);
  }

  .badge {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    font-weight: 600;
    padding: 0.25rem 0.65rem;
    border-radius: 999px;
  }

  .badge.operational {
    color: var(--status-success);
    background: var(--status-success-bg);
  }

  .badge.error {
    color: var(--status-error);
    background: var(--status-error-bg);
  }
</style>
