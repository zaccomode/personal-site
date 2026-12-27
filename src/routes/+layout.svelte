<script lang="ts">
  import "oganesson-svelte/styles.css";
  import "../app.css";
  import { TooltipProvider } from "oganesson-svelte";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();
</script>

<TooltipProvider>
  {@render children()}
</TooltipProvider>
