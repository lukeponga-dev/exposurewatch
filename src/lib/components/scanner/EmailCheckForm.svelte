<script lang="ts">
  interface Props {
    onCheck: (email: string) => void;
    disabled?: boolean;
  }

  let { onCheck, disabled = false }: Props = $props();
  let email = $state("");

  const sampleEmails = [
    "test@example.com",
    "support@github.com",
    "admin@adobe.com",
  ];

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const value = email.trim();
    if (value) onCheck(value);
  }

  function useSample(sample: string) {
    email = sample;
    onCheck(sample);
  }
</script>

<form class="check-form" onsubmit={submit}>
  <div class="input-group">
    <div class="label-row">
      <label for="email" class="label">Target Email Address</label>
    </div>
    <div class="input-wrap">
      <svg
        class="field-icon"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
      <input
        id="email"
        name="email"
        type="email"
        bind:value={email}
        placeholder="target@company.com"
        autocomplete="email"
        spellcheck="false"
        required
        {disabled}
      />
    </div>
    <div class="samples-row">
      <span class="samples-label">Quick test:</span>
      {#each sampleEmails as sample}
        <button
          type="button"
          class="sample-chip"
          onclick={() => useSample(sample)}
          {disabled}
        >
          {sample}
        </button>
      {/each}
    </div>
  </div>

  <button
    type="submit"
    class="submit-btn"
    disabled={disabled || !email.trim()}
  >
    <span class="btn-text">
      {#if disabled}
        <span class="mini-spinner" aria-hidden="true"></span>
        Scanning Breach Records…
      {:else}
        <span>Check Exposure</span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      {/if}
    </span>
  </button>

  <p class="privacy-hint">
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
    Queries are not saved to disk or logged
  </p>
</form>

<style>
  .check-form {
    display: grid;
    gap: 1.15rem;
  }

  .input-group {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .label {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-weight: 700;
    color: var(--text-primary);
  }

  .input-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }

  .field-icon {
    position: absolute;
    left: 1.05rem;
    color: var(--text-secondary);
    pointer-events: none;
    transition: color 0.15s;
  }

  input {
    width: 100%;
    min-height: 50px;
    padding: 0 1rem 0 2.85rem;
    border: 1px solid var(--border);
    border-radius: 8px;
    font-size: 1rem;
    background: var(--bg);
    color: var(--text-primary);
    outline: none;
    transition:
      border-color 0.15s,
      box-shadow 0.15s;
  }

  input::placeholder {
    color: var(--text-tertiary);
  }

  input:hover {
    border-color: var(--accent);
  }

  input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(0, 107, 115, 0.2);
  }

  .input-wrap:focus-within .field-icon {
    color: var(--accent);
  }

  .submit-btn {
    min-height: 50px;
    padding: 0.75rem 1.25rem;
    border: none;
    border-radius: 8px;
    background: var(--accent);
    color: var(--accent-contrast);
    cursor: pointer;
    font-size: 0.95rem;
    font-weight: 600;
    letter-spacing: -0.01em;
    transition:
      background-color 0.15s,
      transform 0.1s;
  }

  .submit-btn:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .btn-text {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    width: 100%;
    white-space: nowrap;
  }

  .submit-btn:not(:disabled):hover {
    background: var(--accent-hover);
  }

  .submit-btn:not(:disabled):active {
    transform: translateY(1px);
  }

  .submit-btn:disabled {
    background: var(--border);
    color: var(--text-tertiary);
    cursor: not-allowed;
  }

  .mini-spinner {
    width: 1rem;
    height: 1rem;
    border: 2px solid rgba(255, 255, 255, 0.35);
    border-top-color: currentColor;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  .privacy-hint {
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.76rem;
    color: var(--text-secondary);
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    input,
    .field-icon,
    .submit-btn,
    .mini-spinner {
      transition: none;
      animation: none;
    }
  }
</style>
