<script lang="ts">
  import { page } from "$app/state";

  interface Props {
    wide?: boolean;
  }

  let { wide = false }: Props = $props();
  let menuOpen = $state(false);

  const pathname = $derived(page.url.pathname);
  const navItems = [
    { href: "/", label: "Email Scanner", match: (p: string) => p === "/" },
    {
      href: "/domain",
      label: "Domain Lookup",
      match: (p: string) => p.startsWith("/domain"),
    },
    {
      href: "/status",
      label: "API Status",
      match: (p: string) => p.startsWith("/status"),
    },
    {
      href: "/docs",
      label: "Documentation",
      match: (p: string) => p.startsWith("/docs"),
    },
  ];
</script>

<header class="site-header" class:wide>
  <div class="container header-inner">
    <div class="header-top">
      <a
        class="brand"
        href="/"
        aria-label="ExposureWatch home"
        onclick={() => (menuOpen = false)}
      >
        <span class="brand-mark" aria-hidden="true">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <circle cx="12" cy="11" r="2.5" fill="currentColor" stroke="none" />
          </svg>
        </span>
        <span class="brand-name">
          Exposure<span class="brand-accent">Watch</span>
        </span>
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
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        {:else}
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        {/if}
      </button>
    </div>

    <nav
      id="primary-site-nav"
      class="header-nav"
      class:open={menuOpen}
      aria-label="Main navigation"
    >
      {#each navItems as item}
        {@const active = item.match(pathname)}
        <a
          class="nav-link"
          class:active
          href={item.href}
          aria-current={active ? "page" : undefined}
          onclick={() => (menuOpen = false)}
        >
          {item.label}
        </a>
      {/each}
    </nav>
  </div>
</header>

<style>
  .site-header {
    --container-max: 1280px;
  }

  .site-header.wide {
    --container-max: 1440px;
  }

  .header-inner {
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
    border-radius: 7px;
    background: var(--accent);
    color: var(--accent-contrast);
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
    transition:
      border-color 0.15s,
      color 0.15s;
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
    .header-inner {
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
