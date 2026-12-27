<script lang="ts">
  import ProjectEditor from "#lib/components/admin/ProjectEditor.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<svelte:head>
  <title>{data.project.name || "New project"} · Admin</title>
</svelte:head>

{#key data.id}
  <ProjectEditor initial={data.project} isNew={!data.id} />
{/key}
