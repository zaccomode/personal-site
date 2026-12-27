<script lang="ts">
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();
</script>

<div class="column site">{@render children()}</div>

<style>
  .column {
    display: flex;
    flex-direction: column;
    gap: 24px;
    max-width: 548px;
    margin: 0 auto;
    padding: 24px;
  }
</style>
