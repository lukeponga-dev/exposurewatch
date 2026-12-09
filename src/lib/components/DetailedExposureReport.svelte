<script lang="ts">
  import type { Breach, PasteLeak, BreachMetrics } from "$lib/types/exposure";

  interface Props {
    breaches?: Breach[];
    pastes?: PasteLeak[];
    analytics?: BreachMetrics | null;
  }

  let { breaches = [], pastes = [], analytics = null }: Props = $props();

  let activeTab = $state<"all" | "passwords" | "companies" | "pastes" | "analytics">("all");
  let expanded = $state(false);

  // Categorize breaches
  const passwordBreaches = $derived(
    breaches.filter((b) =>
      b.dataClasses.some((dc) => {
        const s = dc.toLowerCase();
        return s.includes("password") || s.includes("pin") || s.includes("token") || s.includes("credential") || s.includes("hash");
      })
    )
  );

  const companyBreaches = $derived(breaches);

  const filteredBreaches = $derived(
    activeTab === "passwords"
      ? passwordBreaches
      : activeTab === "companies"
      ? companyBreaches
      : breaches
  );

  const visibleBreaches = $derived(expanded ? filteredBreaches : filteredBreaches.slice(0, 8));

  const pwStrength = $derived(analytics?.passwords_strength?.[0] || null);
  const riskInfo = $derived(analytics?.risk?.[0] || null);
  const yearwise = $derived(analytics?.yearwise_details?.[0] || {});

  function formatBreachDate(dateStr?: string): string {
    if (!dateStr) return "Unknown date";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    } catch {
      return dateStr;
    }
  }

  function isSensitive(dataClass: string): boolean {
    const s = dataClass.toLowerCase();
    return s.includes("password") || s.includes("pin") || s.includes("token") || s.includes("social security") || s.includes("credential");
  }
</script>

<div class="detailed-report" aria-labelledby="detailed-report-heading">
  <div class="report-header">
    <div>
      <span class="label">Comprehensive Threat Breakdown</span>
      <h3 id="detailed-report-heading">Exposed Assets & Breach Analytics</h3>
    </div>
    <div class="summary-pills" aria-label="Exposure summary counts">
      <span class="summary-pill">
        <strong>{passwordBreaches.length}</strong> Passwords / Credentials
      </span>
      <span class="summary-pill">
        <strong>{breaches.length}</strong> Company Databases
      </span>
      <span class="summary-pill">
        <strong>{pastes.length}</strong> Paste Dumps
      </span>
      {#if riskInfo}
        <span class="summary-pill highlight">
          Risk Score: <strong>{riskInfo.risk_score}</strong>
        </span>
      {/if}
    </div>
  </div>

  <!-- Interactive Category Tabs -->
  <div class="filter-tabs" role="tablist" aria-label="Exposure categories">
    <button
      type="button"
      role="tab"
      aria-selected={activeTab === "all"}
      class="tab-btn"
      class:active={activeTab === "all"}
      onclick={() => (activeTab = "all")}
    >
      All Incidents ({breaches.length + pastes.length})
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={activeTab === "passwords"}
      class="tab-btn"
      class:active={activeTab === "passwords"}
      onclick={() => (activeTab = "passwords")}
    >
      Exposed Passwords ({passwordBreaches.length})
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={activeTab === "companies"}
      class="tab-btn"
      class:active={activeTab === "companies"}
      onclick={() => (activeTab = "companies")}
    >
      Company Databases ({companyBreaches.length})
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={activeTab === "pastes"}
      class="tab-btn"
      class:active={activeTab === "pastes"}
      onclick={() => (activeTab = "pastes")}
    >
      Paste Leaks ({pastes.length})
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={activeTab === "analytics"}
      class="tab-btn"
      class:active={activeTab === "analytics"}
      onclick={() => (activeTab = "analytics")}
    >
      Breach Analytics
    </button>
  </div>

  <!-- Content Panels -->
  {#if activeTab === "analytics"}
    <div class="panel-section" role="tabpanel">
      <div class="analytics-grid">
        <div class="analytics-card">
          <span class="analytics-label">Password Strength Breakdown</span>
          {#if pwStrength}
            <div class="strength-stats">
              <div class="stat-row">
                <span>Plain Text Passwords</span>
                <strong class="text-red">{pwStrength.PlainText}</strong>
              </div>
              <div class="stat-row">
                <span>Easy to Crack</span>
                <strong class="text-amber">{pwStrength.EasyToCrack}</strong>
              </div>
              <div class="stat-row">
                <span>Strong Hashes</span>
                <strong class="text-green">{pwStrength.StrongHash}</strong>
              </div>
              <div class="stat-row">
                <span>Unknown / Other</span>
                <strong>{pwStrength.Unknown}</strong>
              </div>
            </div>
          {:else}
            <p class="no-data">No detailed password strength metrics indexed for this query.</p>
          {/if}
        </div>

        <div class="analytics-card">
          <span class="analytics-label">Yearwise Exposure Timeline</span>
          {#if Object.keys(yearwise).length > 0}
            <div class="timeline-list">
              {#each Object.entries(yearwise) as [year, count]}
                <div class="timeline-row">
                  <span class="year">{year}</span>
                  <div class="timeline-bar-wrap">
                    <div class="timeline-bar" style:width={`${Math.min(100, Number(count) * 20)}%`}></div>
                  </div>
                  <span class="count">{count} {Number(count) === 1 ? 'inc.' : 'incs.'}</span>
                </div>
              {/each}
            </div>
          {:else}
            <p class="no-data">No yearwise temporal distribution recorded.</p>
          {/if}
        </div>
      </div>
    </div>
  {:else if activeTab === "pastes"}
    <div class="panel-section" role="tabpanel">
      {#if pastes.length === 0}
        <div class="empty-state">
          <strong>No Paste Leaks Detected</strong>
          <span>This email address was not found in any monitored pastebin or public text dump repositories.</span>
        </div>
      {:else}
        <div class="paste-notice">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
          </svg>
          <span>Paste leaks indicate your email address was published publicly in plain text dumps or code snippets.</span>
        </div>
        <ul class="item-list">
          {#each pastes as paste, idx}
            <li class="item-card paste-card">
              <div class="item-index">{String(idx + 1).padStart(2, "0")}</div>
              <div class="item-content">
                <div class="item-topline">
                  <span class="item-title">{paste.title || paste.source || "Public Paste Dump"}</span>
                  <span class="item-date">{formatBreachDate(paste.date)}</span>
                </div>
                <div class="item-meta">
                  <span class="meta-tag source-tag">Source: {paste.source || "Pastebin"}</span>
                  {#if paste.id}
                    <span class="meta-tag">Ref ID: {paste.id}</span>
                  {/if}
                </div>
              </div>
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  {:else}
    <div class="panel-section" role="tabpanel">
      {#if filteredBreaches.length === 0}
        <div class="empty-state">
          <strong>No Incidents Match This Filter</strong>
          <span>No recorded data breaches or credential exposures match the selected category.</span>
        </div>
      {:else}
        <div class="list-header-row">
          <span class="count-label">Showing {visibleBreaches.length} of {filteredBreaches.length} records</span>
          {#if filteredBreaches.length > 8}
            <button type="button" class="expand-toggle" onclick={() => (expanded = !expanded)}>
              {expanded ? "Show fewer" : `View all (${filteredBreaches.length})`}
            </button>
          {/if}
        </div>

        <ul class="item-list">
          {#each visibleBreaches as breach, idx}
            <li class="item-card breach-card" class:has-password={breach.dataClasses.some(isSensitive)}>
              <div class="item-index">{String(idx + 1).padStart(2, "0")}</div>
              <div class="item-content">
                <div class="item-topline">
                  <div class="title-group">
                    <span class="item-title">{breach.breachName}</span>
                    {#if breach.dataClasses.some(isSensitive)}
                      <span class="password-alert-badge">
                        <span class="red-dot" aria-hidden="true"></span> Password / Token Exposed
                      </span>
                    {/if}
                  </div>
                  <span class="item-date">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    {formatBreachDate(breach.breachDate)}
                  </span>
                </div>

                {#if breach.recordsCount || breach.industry || breach.passwordRisk}
                  <div class="breach-stats-row">
                    {#if breach.recordsCount}
                      <span class="breach-stat">
                        <strong>{breach.recordsCount.toLocaleString()}</strong> records
                      </span>
                    {/if}
                    {#if breach.industry}
                      <span class="breach-stat">{breach.industry}</span>
                    {/if}
                    {#if breach.passwordRisk}
                      <span class="breach-stat risk-{breach.passwordRisk.toLowerCase()}">
                        Password risk: {breach.passwordRisk}
                      </span>
                    {/if}
                  </div>
                {/if}

                {#if breach.description}
                  <p class="breach-description">{breach.description}</p>
                {/if}

                {#if breach.dataClasses.length > 0}
                  <div class="data-classes-grid">
                    <span class="classes-label">Exposed Data Elements:</span>
                    <div class="pills-wrap">
                      {#each breach.dataClasses as dc}
                        <span class="data-pill" class:sensitive-pill={isSensitive(dc)}>
                          {#if isSensitive(dc)}
                            <span class="alert-dot" aria-hidden="true"></span>
                          {/if}
                          {dc}
                        </span>
                      {/each}
                    </div>
                  </div>
                {:else}
                  <p class="no-classes">Company database compromise recorded; specific data fields not indexed.</p>
                {/if}
              </div>
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  {/if}
</div>

<style>
  .detailed-report {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    padding: clamp(1.25rem, 3vw, 2.25rem);
    border: 1px solid var(--border, #D7D7D5);
    border-radius: 12px;
    background: var(--surface, #FFFFFF);
    box-shadow: 0 2px 14px rgba(0, 0, 0, 0.03);
    min-width: 0;
  }

  .report-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1rem;
    padding-bottom: 1.25rem;
    border-bottom: 1px solid var(--border, #D7D7D5);
  }

  .label {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-weight: 700;
    color: var(--accent, #006B73);
  }

  h3 {
    margin: 0.25rem 0 0;
    font-size: clamp(1.15rem, 2.2vw, 1.35rem);
    letter-spacing: -0.02em;
    font-weight: 750;
    color: var(--text-primary, #2B2B2B);
  }

  .summary-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .summary-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-family: ui-monospace, monospace;
    font-size: 0.72rem;
    color: var(--text-secondary, #5A5A5A);
    background: var(--bg, #F2F2F0);
    border: 1px solid var(--border, #D7D7D5);
    padding: 0.25rem 0.65rem;
    border-radius: 6px;
    white-space: nowrap;
  }

  .summary-pill.highlight {
    color: var(--accent, #006B73);
    background: var(--accent-soft, #E0F4F5);
    border-color: rgba(0, 107, 115, 0.2);
  }

  .summary-pill strong {
    color: var(--text-primary, #2B2B2B);
    font-variant-numeric: tabular-nums;
  }

  .filter-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    padding: 0.35rem;
    background: var(--bg, #F2F2F0);
    border: 1px solid var(--border, #D7D7D5);
    border-radius: 8px;
  }

  .tab-btn {
    min-height: 40px;
    padding: 0.45rem 1rem;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: var(--text-secondary, #5A5A5A);
    font-family: inherit;
    font-size: 0.82rem;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.15s, color 0.15s, box-shadow 0.15s;
  }

  .tab-btn:hover {
    color: var(--text-primary, #2B2B2B);
    background: var(--surface, #FFFFFF);
  }

  .tab-btn.active {
    background: var(--surface, #FFFFFF);
    color: var(--accent, #006B73);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  }

  .panel-section {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    min-width: 0;
  }

  .analytics-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1.25rem;
  }

  .analytics-card {
    padding: 1.25rem;
    border-radius: 8px;
    background: var(--bg, #F2F2F0);
    border: 1px solid var(--border, #D7D7D5);
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .analytics-label {
    font-family: ui-monospace, monospace;
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-weight: 700;
    color: var(--text-secondary, #5A5A5A);
  }

  .strength-stats {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .stat-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.85rem;
    color: var(--text-primary, #2B2B2B);
  }

  .text-red { color: var(--status-error, #C94F4F); }
  .text-amber { color: var(--status-warning, #D9A441); }
  .text-green { color: var(--status-success, #2F7F6D); }

  .timeline-list {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .timeline-row {
    display: grid;
    grid-template-columns: 3.5rem minmax(0, 1fr) 3.5rem;
    align-items: center;
    gap: 0.75rem;
    font-family: ui-monospace, monospace;
    font-size: 0.78rem;
    color: var(--text-secondary, #5A5A5A);
  }

  .year {
    font-weight: 700;
    color: var(--text-primary, #2B2B2B);
  }

  .timeline-bar-wrap {
    height: 8px;
    background: var(--surface, #FFFFFF);
    border: 1px solid var(--border, #D7D7D5);
    border-radius: 999px;
    overflow: hidden;
  }

  .timeline-bar {
    height: 100%;
    background: var(--accent, #006B73);
    border-radius: inherit;
  }

  .count {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .no-data {
    margin: 0;
    font-size: 0.82rem;
    color: var(--text-tertiary, #9C9C9C);
    font-style: italic;
  }

  .list-header-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    font-size: 0.8rem;
    color: var(--text-secondary, #5A5A5A);
  }

  .count-label {
    font-family: ui-monospace, monospace;
    font-variant-numeric: tabular-nums;
  }

  .expand-toggle {
    min-height: 36px;
    background: transparent;
    border: 1px solid var(--border, #D7D7D5);
    color: var(--accent, #006B73);
    border-radius: 6px;
    padding: 0.3rem 0.8rem;
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
  }

  .expand-toggle:hover {
    background: var(--accent-soft, #E0F4F5);
    border-color: var(--accent, #006B73);
  }

  .item-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .item-card {
    display: grid;
    grid-template-columns: 2rem minmax(0, 1fr);
    gap: 0.85rem;
    padding: 1.15rem 1.25rem;
    border-radius: 8px;
    background: var(--surface, #FFFFFF);
    border: 1px solid var(--border, #D7D7D5);
    transition: background-color 0.15s, border-color 0.15s;
    min-width: 0;
  }

  .item-card:hover {
    background: var(--surface-hover, #E0F4F5);
    border-color: var(--accent, #006B73);
  }

  .item-card.has-password {
    border-color: rgba(201, 79, 79, 0.35);
  }

  .item-index {
    font-family: ui-monospace, monospace;
    font-size: 0.75rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--accent, #006B73);
    padding-top: 0.1rem;
  }

  .item-content {
    display: grid;
    gap: 0.65rem;
    min-width: 0;
  }

  .item-topline {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .title-group {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    flex-wrap: wrap;
  }

  .item-title {
    font-size: 1rem;
    font-weight: 700;
    color: var(--text-primary, #2B2B2B);
    overflow-wrap: anywhere;
  }

  .password-alert-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-family: ui-monospace, monospace;
    font-size: 0.68rem;
    font-weight: 700;
    color: var(--status-error, #C94F4F);
    background: var(--status-error-bg, #FAEDED);
    border: 1px solid rgba(201, 79, 79, 0.3);
    padding: 0.18rem 0.55rem;
    border-radius: 4px;
    white-space: nowrap;
  }

  .red-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--status-error, #C94F4F);
  }

  .item-date {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-family: ui-monospace, monospace;
    font-size: 0.72rem;
    font-variant-numeric: tabular-nums;
    color: var(--text-secondary, #5A5A5A);
    background: var(--bg, #F2F2F0);
    border: 1px solid var(--border, #D7D7D5);
    padding: 0.2rem 0.6rem;
    border-radius: 4px;
    font-weight: 600;
    white-space: nowrap;
  }

  .breach-stats-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    font-family: ui-monospace, monospace;
    font-size: 0.74rem;
    color: var(--text-secondary, #5A5A5A);
  }

  .breach-stat strong {
    color: var(--text-primary, #2B2B2B);
    font-variant-numeric: tabular-nums;
  }

  .breach-description {
    margin: 0;
    font-size: 0.85rem;
    line-height: 1.55;
    color: var(--text-secondary, #5A5A5A);
  }

  .data-classes-grid {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .classes-label {
    font-family: ui-monospace, monospace;
    font-size: 0.68rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-secondary, #5A5A5A);
  }

  .pills-wrap {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .data-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.76rem;
    color: var(--text-secondary, #5A5A5A);
    background: var(--bg, #F2F2F0);
    border: 1px solid var(--border, #D7D7D5);
    padding: 0.2rem 0.6rem;
    border-radius: 4px;
    overflow-wrap: anywhere;
  }

  .data-pill.sensitive-pill {
    color: var(--status-error, #C94F4F);
    background: var(--status-error-bg, #FAEDED);
    border-color: rgba(201, 79, 79, 0.3);
    font-weight: 650;
  }

  .alert-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--status-error, #C94F4F);
    flex-shrink: 0;
  }

  .no-classes {
    margin: 0;
    font-size: 0.78rem;
    color: var(--text-tertiary, #9C9C9C);
  }

  .paste-notice {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.85rem 1.15rem;
    border-radius: 8px;
    background: var(--accent-soft, #E0F4F5);
    border: 1px solid rgba(0, 107, 115, 0.2);
    color: var(--accent, #006B73);
    font-size: 0.84rem;
  }

  .item-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .meta-tag {
    font-family: ui-monospace, monospace;
    font-size: 0.7rem;
    color: var(--text-secondary, #5A5A5A);
    background: var(--bg, #F2F2F0);
    border: 1px solid var(--border, #D7D7D5);
    padding: 0.15rem 0.5rem;
    border-radius: 4px;
  }

  .source-tag {
    color: var(--accent, #006B73);
    background: var(--accent-soft, #E0F4F5);
  }

  .empty-state {
    padding: 2.5rem 1.5rem;
    text-align: center;
    display: grid;
    place-items: center;
    gap: 0.4rem;
    border-radius: 8px;
    background: var(--bg, #F2F2F0);
    border: 1px dashed var(--border, #D7D7D5);
  }

  .empty-state strong {
    font-size: 1rem;
    color: var(--text-primary, #2B2B2B);
  }

  .empty-state span {
    font-size: 0.84rem;
    color: var(--text-secondary, #5A5A5A);
    max-width: 380px;
  }
</style>
