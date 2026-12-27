<script lang="ts">
  import CardGrid from "#lib/components/CardGrid.svelte";
  import Seo from "#lib/components/Seo.svelte";
  import TextCard from "#lib/components/TextCard.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<Seo
  title="Minor Projects · Isaac Shea"
  description="Smaller tools and experiments by Isaac Shea, a software engineer and interaction designer in Brisbane."
  path="/minor-projects"
/>

<CardGrid items={data.projects} empty="No projects yet.">
  {#snippet card({ slug, name, tagline })}
    <TextCard href="/projects/{slug}" title={name} text={tagline} />
  {/snippet}
</CardGrid>
