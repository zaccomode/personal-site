<script lang="ts">
  import ProjectView from "#lib/components/ProjectView.svelte";
  import Seo from "#lib/components/Seo.svelte";
  import TopBar from "#lib/components/TopBar.svelte";
  import { parseImageUrl } from "#lib/image-url.ts";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const project = $derived(data.project);
  const major = $derived(project.kind === "major");
</script>

<Seo
  title="{project.name} · Isaac Shea"
  description={project.description || project.tagline}
  path="/projects/{project.slug}"
  image={parseImageUrl(project.imageUrl).src || undefined}
/>

<TopBar
  back={major ? "/" : "/minor-projects"}
  backLabel={major ? "Major projects" : "Minor projects"}
  title={project.name}
/>
<main><ProjectView {project} html={data.html} /></main>
