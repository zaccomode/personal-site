<script lang="ts">
  import { ChevronLeft } from "@lucide/svelte";
  import { IconButton } from "oganesson-svelte";
  import type { Snippet } from "svelte";

  interface Props {
    title: string;
    /** Where the back button goes. Leave it out for a top-level page. */
    back?: string;
    /** The page's actions. */
    children?: Snippet;
  }

  let { title, back, children }: Props = $props();
</script>

<header>
  {#if back}<IconButton icon={ChevronLeft} label="Back" href={back} />{/if}
  <h1 class="serif-title">{title}</h1>
  <div class="actions">{@render children?.()}</div>
</header>

<style>
  header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-bottom: 24px;
  }

  h1 {
    flex: 1 1 200px;
    min-width: 0;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
</style>
