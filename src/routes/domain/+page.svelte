<script lang="ts">
  import DomainCheckForm from "$lib/components/scanner/DomainCheckForm.svelte";
  import BreachReport from "$lib/components/scanner/BreachReport.svelte";
  import StatusNotice from "$lib/components/ui/StatusNotice.svelte";
  import { checkDomain } from "$lib/api/exposure";
  import type { DomainLookupResult } from "$lib/types/exposure";

  let loading = $state(false);
  let error = $state("");
  let result = $state<DomainLookupResult | null>(null);

  async function handleDomainCheck(domain: string) {
    loading = true;
    error = "";
    result = null;
    try {
      result = await checkDomain(domain);
    } catch (err) {
      error = err instanceof Error ? err.message : "Unable to audit domain.";
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head>
  <title>ExposureWatch — Domain Lookup</title>
  <meta
    name="description"
    content="Audit corporate domains and inspect associated public data breach records."
  />
</svelte:head>

<main class="container page-main">
  <section class="scanner-hero" aria-labelledby="page-title">
    <div class="scanner-hero-copy">
      <div class="eyebrow-chip">
        <span>Domain Breach Audit</span>
      </div>
      <h1 id="page-title" class="hero-title">
        Corporate domain security <span class="accent-text">auditing.</span>
      </h1>
      <p class="hero-lede">
        Investigate enterprise domains to identify recorded security breaches,
        impacted databases, and exposed data elements across your organization's
        footprint.
      </p>
      <div class="trust-grid" aria-label="Capabilities">
        <div class="trust-card">
          <strong>Domain Scope</strong>
          <span>Root-domain normalization &amp; match</span>
        </div>
        <div class="trust-card">
          <strong>Incident Matching</strong>
          <span>Verified global breach repository</span>
        </div>
        <div class="trust-card">
          <strong>Data Elements</strong>
          <span>Exposed schema identification</span>
        </div>
      </div>
    </div>

    <section class="check-panel" aria-labelledby="check-heading">
      <div class="panel-heading">
        <div>
          <span class="section-label">Domain Audit</span>
          <h2 id="check-heading">Search domain records</h2>
        </div>
      </div>
      <DomainCheckForm onCheck={handleDomainCheck} disabled={loading} />
    </section>
  </section>

  {#if loading}
    <StatusNotice
      variant="loading"
      title="Auditing Domain Incidents"
      message="Cross-referencing global breach repository…"
    />
  {:else if error}
    <StatusNotice variant="error" title="Audit Incomplete" message={error} />
  {:else if result}
    <section class="results-section" aria-live="polite">
      <div class="result-header">
        <div class="result-header-left">
          <span class="section-label">Domain Audit Report</span>
          <div class="result-title-row">
            <h2>{result.domain}</h2>
            <span class="security-chip {result.isExposed ? 'high' : 'low'}">
              {result.isExposed
                ? `${result.breaches.length} Incidents Found`
                : "No Incidents"}
            </span>
          </div>
        </div>
      </div>
      <BreachReport mode="domain" breaches={result.breaches} />
    </section>
  {/if}
</main>
