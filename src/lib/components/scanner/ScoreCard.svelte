<script lang="ts">
  import type { ExposureLevel } from "$lib/types/exposure";

  interface Props {
    score: number;
    level: ExposureLevel;
  }

  let { score, level }: Props = $props();
  const levelClass = $derived(level.toLowerCase());
</script>

<div class="score-card {levelClass}" aria-label="Exposure risk score">
  <div class="score-topline">
    <div class="topline-left">
      <span class="pulse-indicator"></span>
      <span class="label">Threat Evaluation</span>
    </div>
    <span class="level-badge {levelClass}">
      {level} Risk
    </span>
  </div>

  <div class="score-display">
    <div class="score-value-wrap">
      <strong class="score-number {levelClass}">{score}</strong>
      <div class="score-scale">
        <span class="max-score">/ 100</span>
        <span class="scale-label">Risk Index</span>
      </div>
    </div>

    <div class="meter-track" aria-hidden="true">
      <div
        class="meter-bar {levelClass}"
        style:width={`${Math.min(100, Math.max(0, score))}%`}
      ></div>
    </div>
  </div>

  <div class="score-details">
    <div class="detail-row">
      <span class="detail-label">Status</span>
      <strong class="detail-val">
        {#if level === "Critical"}Immediate action advised
        {:else if level === "High"}High exposure identified
        {:else if level === "Medium"}Moderate exposure
        {:else}Low exposure detected
        {/if}
      </strong>
    </div>
    <p class="description">
      Derived from matched breach count and public paste leak exposure.
    </p>
  </div>
</div>

<style>
  .score-card {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.35rem;
    padding: clamp(1.2rem, 3vw, 2rem);
    border: 1px solid var(--border);
    border-radius: 12px;
    background: var(--surface);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.02);
    min-width: 0;
  }

  .score-topline {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
  }

  .topline-left {
    display: flex;
    align-items: center;
    gap: 0.55rem;
  }

  .pulse-indicator {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--accent);
    flex-shrink: 0;
  }

  .score-card.critical .pulse-indicator,
  .score-card.high .pulse-indicator {
    background: var(--status-error);
  }

  .score-card.medium .pulse-indicator {
    background: var(--status-warning);
  }

  .score-card.low .pulse-indicator {
    background: var(--status-success);
  }

  .label {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-weight: 700;
    color: var(--text-secondary);
  }

  .level-badge {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    padding: 0.25rem 0.65rem;
    border-radius: 999px;
    white-space: nowrap;
  }

  .level-badge.critical,
  .level-badge.high {
    color: var(--status-error);
    background: var(--status-error-bg);
  }

  .level-badge.medium {
    color: var(--status-warning);
    background: var(--status-warning-bg);
  }

  .level-badge.low {
    color: var(--status-success);
    background: var(--status-success-bg);
  }

  .score-display {
    display: grid;
    gap: 0.75rem;
  }

  .score-value-wrap {
    display: flex;
    align-items: baseline;
    gap: 0.6rem;
  }

  .score-number {
    font-size: clamp(3rem, 5vw, 4.6rem);
    line-height: 0.88;
    font-weight: 800;
    letter-spacing: -0.05em;
    font-variant-numeric: tabular-nums;
  }

  .score-number.critical,
  .score-number.high {
    color: var(--status-error);
  }

  .score-number.medium {
    color: var(--status-warning);
  }

  .score-number.low {
    color: var(--status-success);
  }

  .score-scale {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
  }

  .max-score {
    font-size: 1rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--text-secondary);
  }

  .scale-label {
    font-family: var(--font-mono);
    font-size: 0.65rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-tertiary);
  }

  .meter-track {
    height: 6px;
    border-radius: 99px;
    background: var(--bg);
    border: 1px solid var(--border);
    overflow: hidden;
  }

  .meter-bar {
    height: 100%;
    border-radius: inherit;
    transition: width 0.5s ease;
  }

  .meter-bar.critical,
  .meter-bar.high {
    background: var(--status-error);
  }

  .meter-bar.medium {
    background: var(--status-warning);
  }

  .meter-bar.low {
    background: var(--status-success);
  }

  .score-details {
    display: grid;
    gap: 0.65rem;
    padding-top: 1.25rem;
    border-top: 1px solid var(--border);
  }

  .detail-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.35rem 0.75rem;
  }

  .detail-label {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-secondary);
  }

  .detail-val {
    font-size: 0.88rem;
    font-weight: 600;
    color: var(--text-primary);
  }

  .description {
    margin: 0;
    font-size: 0.82rem;
    line-height: 1.5;
    color: var(--text-secondary);
  }

  @media (prefers-reduced-motion: reduce) {
    .meter-bar {
      transition: none;
    }
  }
</style>
