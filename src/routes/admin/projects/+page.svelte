<script lang="ts">
  import { Plus } from "@lucide/svelte";
  import { Button, Text } from "oganesson-svelte";
  import PageHeader from "#lib/components/admin/PageHeader.svelte";
  import ProjectOrder from "#lib/components/admin/ProjectOrder.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<svelte:head>
  <title>Projects · Admin</title>
</svelte:head>

<PageHeader title="Projects">
  <Button href="/admin/projects/new" icon={Plus} appearance="prominent">New project</Button>
</PageHeader>

<div class="lists">
  <ProjectOrder title="Major projects" projects={data.major} />
  <ProjectOrder title="Minor projects" projects={data.minor} />
  <Text variant="small-label">Drag a project by its handle to change the order on the site.</Text>
</div>

<style>
  .lists {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
</style>
