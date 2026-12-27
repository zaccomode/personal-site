<script lang="ts">
  import CardGrid from "#lib/components/CardGrid.svelte";
  import ProjectCard from "#lib/components/ProjectCard.svelte";
  import Seo from "#lib/components/Seo.svelte";
  import { DESCRIPTION, NAME, ORIGIN } from "#lib/site.ts";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<Seo
  title={NAME}
  description={DESCRIPTION}
  path="/"
  jsonLd={{
    "@type": "Person",
    name: NAME,
    url: ORIGIN,
    jobTitle: "Software engineer and interaction designer",
    sameAs: [
      "https://github.com/zaccomode",
      "https://www.linkedin.com/in/zaccomode/",
      "https://www.instagram.com/zaccomode/",
      "https://threads.net/@zaccomode",
    ],
  }}
/>

<CardGrid items={data.projects} empty="No projects yet.">
  {#snippet card(project)}<ProjectCard {project} />{/snippet}
</CardGrid>
