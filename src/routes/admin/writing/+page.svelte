<script lang="ts">
  import { ChevronRight, Plus } from "@lucide/svelte";
  import { Button, FormGroup, RowButton, Text } from "oganesson-svelte";
  import PageHeader from "#lib/components/admin/PageHeader.svelte";
  import { formatDate } from "#lib/text.ts";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
</script>

<svelte:head>
  <title>Writing · Admin</title>
</svelte:head>

<PageHeader title="Writing">
  <Button href="/admin/writing/new" icon={Plus} appearance="prominent">New post</Button>
</PageHeader>

<FormGroup>
  {#each data.posts as post (post.id)}
    <div>
      <RowButton
        href="/admin/writing/{post.id}"
        secondaryLabel={post.status === "draft" ? "Draft" : formatDate(post.publishedOn)}
        secondaryIcon={ChevronRight}
      >
        {post.title}
      </RowButton>
    </div>
  {:else}
    <Text>Nothing here yet. Your first post will show up in this list.</Text>
  {/each}
</FormGroup>
