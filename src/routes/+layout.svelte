<script lang="ts">
  import "../app.css";
  import { dev } from "$app/environment";
  import { page } from "$app/state";
  import { injectAnalytics } from "@vercel/analytics/sveltekit";
  import SiteHeader from "$lib/components/layout/SiteHeader.svelte";
  import SiteFooter from "$lib/components/layout/SiteFooter.svelte";
  import type { Snippet } from "svelte";

  injectAnalytics({ mode: dev ? "development" : "production" });

  let { children }: { children: Snippet } = $props();
  const isDocs = $derived(page.url.pathname.startsWith("/docs"));
</script>

<div class="app-shell">
  <SiteHeader wide={isDocs} />
  {@render children()}
  <SiteFooter wide={isDocs} />
</div>
