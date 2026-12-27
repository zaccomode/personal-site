<script lang="ts">
  import PostEditor from "#lib/components/admin/PostEditor.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<svelte:head>
  <title>{data.post.title || "New post"} · Admin</title>
</svelte:head>

{#key data.id}
  <PostEditor initial={data.post} isNew={!data.id} />
{/key}
