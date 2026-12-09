<script lang="ts">
  import { dev } from "$app/environment";
  import { injectAnalytics } from "@vercel/analytics/sveltekit";
  import type { Snippet } from "svelte";

  injectAnalytics({ mode: dev ? "development" : "production" });

  let { children }: { children: Snippet } = $props();
</script>

{@render children()}
