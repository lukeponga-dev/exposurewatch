<script lang="ts">
  import { page } from "$app/state";

  interface Props {
    maxWidth?: string;
  }

  let { maxWidth = "1280px" }: Props = $props();
  let menuOpen = $state(false);

  const pathname = $derived(page.url.pathname);
  const isEmail = $derived(pathname === "/");
  const isDomain = $derived(pathname.startsWith("/domain"));
  const isStatus = $derived(pathname.startsWith("/status"));
  const isDocs = $derived(pathname.startsWith("/docs"));
</script>

<header class="site-header" style={`--header-max-width: ${maxWidth}`}>
  <div class="header-top">
    <a class="brand" href="/" aria-label="ExposureWatch home" onclick={() => (menuOpen = false)}>
      <span class="brand-mark" aria-hidden="true">E</span>
      <span class="brand-name">Exposure<span class="brand-accent">Watch</span></span>
    </a>

    <button
      type="button"
      class="menu-toggle"
      aria-expanded={menuOpen}
      aria-controls="primary-site-nav"
      aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
      onclick={() => (menuOpen = !menuOpen)}
    >
      {#if menuOpen}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      {:else}
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      {/if}
    </button>
  </div>

  <nav id="primary-site-nav" class="header-nav" class:open={menuOpen} aria-label="Main navigation">
    <a
      class="nav-link"
      class:active={isEmail}
      href="/"
      aria-current={isEmail ? "page" : undefined}
      onclick={() => (menuOpen = false)}
    >
      Email Scanner
    </a>
    <a
      class="nav-link"
      class:active={isDomain}
      href="/domain"
      aria-current={isDomain ? "page" : undefined}
      onclick={() => (menuOpen = false)}
    >
      Domain Lookup
    </a>
    <a
      class="nav-link"
      class:active={isStatus}
      href="/status"
      aria-current={isStatus ? "page" : undefined}
      onclick={() => (menuOpen = false)}
    >
      API Status
    </a>
    <a
      class="nav-link"
      class:active={isDocs}
      href="/docs"
      aria-current={isDocs ? "page" : undefined}
      onclick={() => (menuOpen = false)}
    >
      Documentation
    </a>
  </nav>
</header>

<style>
  .site-header {
    width: min(var(--header-max-width, 1280px), calc(100% - clamp(1.5rem, 5vw, 4rem)));
    margin-inline: auto;
    min-height: 68px;
    padding-block: 0.75rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem 2rem;
    border-bottom: 1px solid var(--border);
  }

  .header-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    text-decoration: none;
    color: var(--text-primary);
    white-space: nowrap;
    flex-shrink: 0;
  }

  .brand-mark {
    display: grid;
    place-items: center;
    width: 2.1rem;
    height: 2.1rem;
    border-radius: 6px;
    background: var(--accent);
    color: var(--accent-contrast);
    font-size: 0.95rem;
    font-weight: 800;
  }

  .brand-name {
    font-size: clamp(1rem, 2.5vw, 1.15rem);
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--text-primary);
  }

  .brand-accent {
    color: var(--accent);
  }

  .menu-toggle {
    display: none;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--surface);
    color: var(--text-primary);
    cursor: pointer;
    transition: border-color 0.15s, color 0.15s;
  }
  .menu-toggle:hover {
    border-color: var(--accent);
    color: var(--accent);
  }
  .menu-toggle:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .header-nav {
    display: flex;
    align-items: center;
    gap: clamp(0.75rem, 2vw, 1.5rem);
    flex-shrink: 0;
  }

  .nav-link {
    display: inline-flex;
    align-items: center;
    min-height: 40px;
    color: var(--text-secondary);
    text-decoration: none;
    font-size: 0.875rem;
    font-weight: 500;
    white-space: nowrap;
    position: relative;
    transition: color 0.15s;
  }
  .nav-link:hover {
    color: var(--accent-hover);
  }
  .nav-link.active {
    color: var(--accent);
    font-weight: 600;
  }
  .nav-link:focus-visible,
  .brand:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 4px;
    border-radius: 4px;
  }

  @media (max-width: 720px) {
    .site-header {
      flex-direction: column;
      align-items: stretch;
      gap: 0;
      padding-block: 0.65rem;
    }
    .header-top {
      min-height: 48px;
    }
    .menu-toggle {
      display: inline-flex;
    }
    .header-nav {
      display: none;
      flex-direction: column;
      align-items: stretch;
      gap: 0.25rem;
      padding-top: 0.75rem;
      margin-top: 0.65rem;
      border-top: 1px solid var(--border);
    }
    .header-nav.open {
      display: flex;
    }
    .nav-link {
      min-height: 44px;
      padding: 0.45rem 0.75rem;
      border-radius: 8px;
      font-size: 0.92rem;
    }
    .nav-link:hover {
      background: var(--surface);
    }
    .nav-link.active {
      background: var(--accent-soft);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .menu-toggle,
    .nav-link {
      transition: none;
    }
  }
</style>
