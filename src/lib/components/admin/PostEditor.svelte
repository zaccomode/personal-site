<script lang="ts">
  import { enhance } from "$app/forms";
  import { Form, FormField, FormGroup, TextInput, Textarea } from "oganesson-svelte";
  import { untrack } from "svelte";
  import PostView from "#lib/components/PostView.svelte";
  import { firstParagraph } from "#lib/markdown.ts";
  import { slugify, truncate } from "#lib/text.ts";
  import type { Post } from "#lib/types.ts";
  import { createEditor } from "./editor.svelte.ts";
  import MarkdownField from "./MarkdownField.svelte";
  import SaveBar from "./SaveBar.svelte";

  let { initial, isNew }: { initial: Omit<Post, "id" | "updatedAt">; isNew: boolean } = $props();

  const post = $state(untrack(() => ({ ...initial })));
  const editor = createEditor(
    () => post,
    (status) => (post.status = status),
  );

  // A new post's address follows its title until the address is edited.
  let ownSlug = $state(untrack(() => !isNew));
</script>

<SaveBar
  title={isNew ? "New post" : "Edit post"}
  back="/admin/writing"
  noun="post"
  form="post-editor"
  {editor}
  status={post.status}
  {isNew}
  href="/writing/{post.slug}"
/>

<Form id="post-editor" method="POST" action="?/save" {@attach enhance(editor.submit)}>
  <FormGroup>
    <FormField label="Title" required>
      <TextInput
        bind:value={post.title}
        placeholder="My new post..."
        maxlength={200}
        oninput={() => {
          if (!ownSlug) post.slug = slugify(post.title);
        }}
      />
    </FormField>
    <FormField
      label="Address"
      description="isaacshea.com/writing/{post.slug ||
      '…'}. Links to the old address stop working if you change it."
      required
    >
      <TextInput
        bind:value={post.slug}
        placeholder="my-new-post..."
        maxlength={100}
        oninput={() => (ownSlug = true)}
      />
    </FormField>
    <FormField label="Date" required>
      <TextInput type="date" bind:value={post.publishedOn} />
    </FormField>
    <FormField
      label="Summary"
      description="Shown on the card and in search results. Leave it empty to use the opening words."
    >
      <Textarea
        bind:value={post.description}
        height={80}
        maxlength={500}
        placeholder={truncate(firstParagraph(post.body), 160) || "What the post is about..."}
      />
    </FormField>
  </FormGroup>
  <MarkdownField bind:value={post.body} label="Post" placeholder="Start writing...">
    {#snippet preview(html)}
      <PostView title={post.title || "Untitled"} publishedOn={post.publishedOn} {html} />
    {/snippet}
  </MarkdownField>
</Form>
