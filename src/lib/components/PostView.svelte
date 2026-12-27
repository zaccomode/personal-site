<script lang="ts">
  import { Text } from "oganesson-svelte";
  import { NAME } from "#lib/site.ts";
  import { formatDate } from "#lib/text.ts";

  interface Props {
    title: string;
    /** YYYY-MM-DD. */
    publishedOn: string;
    /** The body, already rendered from Markdown. */
    html: string;
  }

  let { title, publishedOn, html }: Props = $props();
</script>

<article>
  <header>
    <h1 class="serif-title layer" style="--layer: 1">{title}</h1>
    <Text variant="caption" class="layer" style="--layer: 2">
      {NAME} · <time datetime={publishedOn}>{formatDate(publishedOn)}</time>
    </Text>
  </header>
  <div class="prose" style="--layer-start: 3">{@html html}</div>
</article>

<style>
  article {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  header {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
</style>
