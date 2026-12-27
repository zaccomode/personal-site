<script lang="ts">
  import CardGrid from "#lib/components/CardGrid.svelte";
  import Seo from "#lib/components/Seo.svelte";
  import TextCard from "#lib/components/TextCard.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<Seo
  title="Writing · Isaac Shea"
  description="Isaac Shea on software engineering, interaction design and building things with AI."
  path="/writing"
/>

<CardGrid items={data.posts} empty="Nothing published yet.">
  {#snippet card({ slug, title, text })}
    <TextCard href="/writing/{slug}" {title} {text} />
  {/snippet}
</CardGrid>
