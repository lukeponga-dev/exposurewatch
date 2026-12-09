<script lang="ts">
  interface Props {
    wide?: boolean;
  }

  let { wide = false }: Props = $props();
</script>

<footer class="site-footer" class:wide>
  <div class="container footer-inner">
    <div class="footer-col">
      <span class="footer-brand">
        Exposure<span class="accent-text">Watch</span>
      </span>
      <span class="footer-desc">
        Breach exposure intelligence powered by XposedOrNot.
      </span>
    </div>
    <div class="footer-meta">
      <span>Transient 15-minute memory cache · No lookups persisted</span>
    </div>
  </div>
</footer>

<style>
  .site-footer {
    --container-max: 1280px;
  }

  .site-footer.wide {
    --container-max: 1440px;
  }

  .footer-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem 1.5rem;
    padding: 1.75rem 0 2.5rem;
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
    margin-top: 0.2rem;
    font-size: 0.74rem;
    color: var(--text-secondary);
  }

  @media (max-width: 640px) {
    .footer-inner {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.75rem;
    }
  }
</style>
