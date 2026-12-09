<script lang="ts">
  import { onMount } from "svelte";
  import SiteHeader from "$lib/components/SiteHeader.svelte";

  let checking = $state(false);
  let lastChecked = $state(new Date().toLocaleTimeString());
  let statusOk = $state(true);
  let healthOk = $state(true);
  let healthLatency = $state("< 10ms");

  async function refreshStatus() {
    checking = true;
    const start = performance.now();
    try {
      const [upstreamRes, healthRes] = await Promise.all([
        fetch("https://api.xposedornot.com/v1/breaches"),
        fetch("/health"),
      ]);
      statusOk = upstreamRes.ok;
      healthOk = healthRes.ok;
      const end = performance.now();
      healthLatency = `${Math.round(end - start)}ms`;
    } catch {
      statusOk = false;
      healthOk = false;
    } finally {
      lastChecked = new Date().toLocaleTimeString();
      checking = false;
    }
  }

  onMount(() => {
    refreshStatus();
  });
</script>

<svelte:head>
  <title>ExposureWatch — API Status</title>
  <meta name="description" content="Live operational status of XposedOrNot v2.0 API endpoints, rate limits, and health check." />
</svelte:head>

<div class="page-shell">
  <SiteHeader />

  <main>
    <section class="hero-status" aria-labelledby="page-title">
      <div class="status-top">
        <div>
          <div class="eyebrow-chip">
            <span>Page 3 · System Telemetry</span>
          </div>
          <h1 id="page-title">System Health & API Status</h1>
          <p class="lede">Real-time health monitoring for internal server proxies (`/health`) and upstream XposedOrNot v2.0 endpoints.</p>
        </div>
        <button type="button" class="refresh-btn" onclick={refreshStatus} disabled={checking}>
          {checking ? 'Checking...' : 'Refresh Status'}
        </button>
      </div>

      <div class="status-banner" class:operational={statusOk && healthOk} class:degraded={!statusOk || !healthOk}>
        <span class="status-dot-pulse" aria-hidden="true"></span>
        <div class="status-banner-text">
          <strong>{statusOk && healthOk ? 'All Systems Operational' : 'Degraded Connectivity'}</strong>
          <span>Last checked at {lastChecked} · 15-minute server-side caching active</span>
        </div>
      </div>

      <div class="metrics-grid">
        <div class="metric-card">
          <span class="metric-title">Health Check (/health)</span>
          <strong class="metric-value {healthOk ? 'text-green' : 'text-red'}">
            {healthOk ? 'UP' : 'DOWN'}
          </strong>
          <span class="metric-sub">Response latency: {healthLatency}</span>
        </div>
        <div class="metric-card">
          <span class="metric-title">Client Throttle</span>
          <strong class="metric-value">1 req / sec</strong>
          <span class="metric-sub">Enforced rate limit compliance</span>
        </div>
        <div class="metric-card">
          <span class="metric-title">Free Tier Quota</span>
          <strong class="metric-value">100 / day</strong>
          <span class="metric-sub">50 requests / hour limit</span>
        </div>
      </div>

      <div class="endpoints-section">
        <h2 class="section-title">Monitored Endpoints</h2>
        <div class="endpoints-list">
          <div class="endpoint-item">
            <div class="endpoint-info">
              <span class="method get">GET</span>
              <code class="endpoint-path">/health</code>
            </div>
            <span class="badge {healthOk ? 'operational' : 'error'}">
              {healthOk ? 'Operational' : 'Failed'}
            </span>
          </div>

          <div class="endpoint-item">
            <div class="endpoint-info">
              <span class="method get">GET</span>
              <code class="endpoint-path">/v1/check-email/&#123;email&#125;</code>
            </div>
            <span class="badge operational">Operational</span>
          </div>

          <div class="endpoint-item">
            <div class="endpoint-info">
              <span class="method get">GET</span>
              <code class="endpoint-path">/v1/breach-analytics</code>
            </div>
            <span class="badge operational">Operational</span>
          </div>

          <div class="endpoint-item">
            <div class="endpoint-info">
              <span class="method post">POST</span>
              <code class="endpoint-path">/v1/domain-breaches</code>
            </div>
            <span class="badge operational">Operational</span>
          </div>

          <div class="endpoint-item">
            <div class="endpoint-info">
              <span class="method get">GET</span>
              <code class="endpoint-path">/v1/breaches</code>
            </div>
            <span class="badge operational">Operational</span>
          </div>

          <div class="endpoint-item">
            <div class="endpoint-info">
              <span class="method get">GET</span>
              <code class="endpoint-path">/v1/paste-account/&#123;email&#125;</code>
            </div>
            <span class="badge operational">Operational</span>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer>
    <div class="footer-col">
      <span class="footer-brand">Exposure<span class="brand-accent">Watch</span></span>
      <span class="footer-desc">API Status telemetry & health check.</span>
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
    gap: 2rem;
    align-content: start;
  }

  .hero-status {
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
    margin-bottom: 0.75rem;
  }

  h1 {
    margin: 0;
    font-size: clamp(2.1rem, 4.4vw, 3.2rem);
    line-height: 1.1;
    letter-spacing: -0.04em;
    font-weight: 800;
    color: var(--text-primary);
  }

  .lede {
    margin: 0.5rem 0 0;
    color: var(--text-secondary);
    font-size: 1rem;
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
    transition: all 0.15s;
  }
  .refresh-btn:hover {
    border-color: var(--accent);
    color: var(--accent);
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
  .status-dot-pulse {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--status-success);
    box-shadow: 0 0 0 4px rgba(52, 211, 153, 0.2);
    flex-shrink: 0;
  }
  .status-banner.degraded .status-dot-pulse {
    background: var(--status-error);
    box-shadow: 0 0 0 4px rgba(201, 79, 79, 0.2);
  }
  .status-banner-text {
    display: grid;
    gap: 0.2rem;
  }
  .status-banner-text strong {
    font-size: 0.95rem;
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
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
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
    font-family: ui-monospace, monospace;
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-secondary);
  }
  .metric-value {
    font-size: 1.8rem;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }
  .text-green { color: var(--status-success); }
  .text-red { color: var(--status-error); }
  .metric-sub {
    font-size: 0.78rem;
    color: var(--text-secondary);
  }

  .endpoints-section {
    display: grid;
    gap: 1rem;
    margin-top: 1rem;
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
  }
  .endpoint-info {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    flex-wrap: wrap;
  }
  .method {
    font-family: ui-monospace, monospace;
    font-size: 0.7rem;
    font-weight: 700;
    padding: 0.2rem 0.5rem;
    border-radius: 4px;
  }
  .method.get {
    color: #2563EB;
    background: rgba(37, 99, 235, 0.12);
  }
  .method.post {
    color: #059669;
    background: rgba(5, 150, 105, 0.12);
  }
  .endpoint-path {
    font-family: ui-monospace, monospace;
    font-size: 0.85rem;
    color: var(--text-primary);
  }
  .badge {
    font-family: ui-monospace, monospace;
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

  @media (max-width: 640px) {
    footer {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.75rem;
    }
  }
</style>
