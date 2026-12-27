<script lang="ts">
  import { enhance } from "$app/forms";
  import { ArrowUpRight, Trash2 } from "@lucide/svelte";
  import { Button, Dialog, IconButton, Text } from "oganesson-svelte";
  import type { Status } from "#lib/types.ts";
  import type { createEditor } from "./editor.svelte.ts";
  import PageHeader from "./PageHeader.svelte";

  interface Props {
    title: string;
    back: string;
    /** What's being edited, such as "post". */
    noun: string;
    /** The id of the editor's form. */
    form: string;
    editor: ReturnType<typeof createEditor>;
    status: Status;
    isNew: boolean;
    /** The public page, when it's published. */
    href: string;
  }

  let { title, back, noun, form, editor, status, isNew, href }: Props = $props();

  const draft = $derived(status === "draft");
  let deleteForm = $state<HTMLFormElement>();
</script>

<!-- The first button keeps the current status, as pressing Return in a field uses it. -->
<PageHeader {title} {back}>
  {#if !isNew}
    {#if !draft}
      <IconButton icon={ArrowUpRight} label="View {noun}" {href} target="_blank" />
    {/if}
    <Dialog
      title="Delete this {noun}?"
      description="It will be removed from the site. This can't be undone."
      confirmLabel="Delete"
      confirmIcon={Trash2}
      onConfirm={() => deleteForm?.requestSubmit()}
    >
      {#snippet trigger({ props })}
        <IconButton {...props} icon={Trash2} label="Delete {noun}" colorway="danger" />
      {/snippet}
    </Dialog>
  {/if}
  <Button
    type="submit"
    {form}
    value={status}
    appearance={draft ? "subtle" : "prominent"}
    disabled={editor.saving}
  >
    {draft ? "Save draft" : "Save"}
  </Button>
  <Button
    type="submit"
    {form}
    value={draft ? "published" : "draft"}
    appearance={draft ? "prominent" : "subtle"}
    disabled={editor.saving}
  >
    {draft ? "Publish" : "Unpublish"}
  </Button>
</PageHeader>
<form
  bind:this={deleteForm}
  method="POST"
  action="?/delete"
  hidden
  {@attach enhance(editor.submit)}
></form>
<Text
  variant="small-label"
  role={editor.failed ? "alert" : "status"}
  class={["message", editor.failed && "failed"]}
>
  {editor.message || (draft ? "Draft: only you can see this" : "Published")}
</Text>

<style>
  :global(.message) {
    margin: -16px 0 8px;
  }

  :global(.message.failed) {
    color: var(--og-color-danger);
  }
</style>
