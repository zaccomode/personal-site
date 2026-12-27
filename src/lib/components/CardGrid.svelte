<script lang="ts" generics="T extends { slug: string }">
  import { Text } from "oganesson-svelte";
  import type { Snippet } from "svelte";

  let { items, empty, card }: { items: T[]; empty: string; card: Snippet<[T]> } = $props();
</script>

{#if items.length}
  <ul>
    {#each items as item, i (item.slug)}
      <li class="layer" style:--row={Math.floor(i / 2)} style:--index={i}>{@render card(item)}</li>
    {/each}
  </ul>
{:else}
  <Text class="layer">{empty}</Text>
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

  /* Cards side by side arrive together. */
  li {
    --layer: var(--row);
  }

  li > :global(*) {
    height: 100%;
  }

  @media (max-width: 479px) {
    ul {
      grid-template-columns: minmax(0, 1fr);
    }

    li {
      --layer: var(--index);
    }
  }
</style>
