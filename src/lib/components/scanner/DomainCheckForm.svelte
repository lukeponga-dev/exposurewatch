<script lang="ts">
  interface Props {
    onCheck: (domain: string) => void;
    disabled?: boolean;
  }

  let { onCheck, disabled = false }: Props = $props();
  let domain = $state("");

  const sampleDomains = [
    "twitter.com",
    "123rf.com",
    "canva.com",
    "dropbox.com",
    "adobe.com",
  ];

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const value = domain.trim();
    if (value) onCheck(value);
  }

  function useSample(sample: string) {
    domain = sample;
    onCheck(sample);
  }
</script>

<form class="domain-form" onsubmit={submit}>
  <div class="input-group">
    <label for="domain" class="label">Target Domain</label>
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
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path
          d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"
        />
      </svg>
      <input
        id="domain"
        name="domain"
        type="text"
        bind:value={domain}
        placeholder="e.g. adobe.com"
        autocomplete="off"
        spellcheck="false"
        required
        {disabled}
      />
    </div>
    <div class="samples-row">
      <span class="samples-label">Quick samples:</span>
      {#each sampleDomains as sample}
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
    disabled={disabled || !domain.trim()}
  >
    {disabled ? "Auditing Domain…" : "Audit Domain"}
  </button>
</form>

<style>
  .domain-form {
    display: grid;
    gap: 1.15rem;
  }

  .input-group {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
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
    transition: background-color 0.15s;
  }

  .submit-btn:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .submit-btn:not(:disabled):hover {
    background: var(--accent-hover);
  }

  .submit-btn:disabled {
    background: var(--border);
    color: var(--text-tertiary);
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    input,
    .field-icon,
    .submit-btn {
      transition: none;
    }
  }
</style>
