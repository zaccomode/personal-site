<script lang="ts" generics="T extends { slug: string }">
  import { Text } from "oganesson-svelte";
  import type { Snippet } from "svelte";

  let { items, empty, card }: { items: T[]; empty: string; card: Snippet<[T]> } = $props();
</script>

{#if items.length}
  <ul>
    {#each items as item (item.slug)}
      <li>{@render card(item)}</li>
    {/each}
  </ul>
{:else}
  <Text>{empty}</Text>
{/if}

<style>
  ul {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li > :global(*) {
    height: 100%;
  }

  @media (max-width: 479px) {
    ul {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
