<script lang="ts">
  import { ImagePlus } from "@lucide/svelte";
  import { Button, FormGroup, SegmentedControl, Text, Textarea } from "oganesson-svelte";
  import { tick, type Snippet } from "svelte";
  import { renderMarkdown } from "#lib/markdown.ts";
  import { IMAGE_ACCEPT, uploadImage } from "./upload.ts";

  interface Props {
    value: string;
    /** Names the textarea, such as "Post". */
    label: string;
    placeholder: string;
    /** Shows the page as readers will see it, given the rendered body. */
    preview: Snippet<[html: string]>;
  }

  let { value = $bindable(), label, placeholder, preview }: Props = $props();

  const ALT = "Describe the image";

  let view = $state("write");
  let textarea = $state<HTMLTextAreaElement | null>(null);
  let picker = $state<HTMLInputElement>();
  let uploading = $state(0);
  let problem = $state("");

  /** Uploads each image and adds it to the text at the cursor. */
  async function addImages(files: Iterable<File>) {
    problem = "";
    for (const file of files) {
      uploading++;
      try {
        await insertImage(await uploadImage(file));
      } catch (cause) {
        problem = `${file.name}: ${cause instanceof Error ? cause.message : "Upload failed."}`;
      } finally {
        uploading--;
      }
    }
  }

  async function insertImage(url: string) {
    const start = textarea?.selectionStart ?? value.length;
    const end = textarea?.selectionEnd ?? start;
    // An image sits in a paragraph of its own.
    const before = value.slice(0, start).replace(/\n*$/, (gap, at) => (at ? "\n\n" : gap));
    const after = value.slice(end).replace(/^\n*/, "\n\n");
    value = `${before}![${ALT}](${url})${after}`;
    await tick();
    // Select the description, ready to type over.
    textarea?.focus();
    textarea?.setSelectionRange(before.length + 2, before.length + 2 + ALT.length);
  }

  const imagesIn = (data: DataTransfer | null) =>
    [...(data?.files ?? [])].filter((file) => file.type.startsWith("image/"));

  function onpaste(event: ClipboardEvent) {
    const images = imagesIn(event.clipboardData);
    if (!images.length) return;
    event.preventDefault();
    void addImages(images);
  }

  function ondrop(event: DragEvent) {
    const images = imagesIn(event.dataTransfer);
    if (!images.length) return;
    event.preventDefault();
    void addImages(images);
  }
</script>

<section aria-label={label}>
  <div class="bar">
    <SegmentedControl
      bind:value={view}
      items={[
        { value: "write", label: "Write" },
        { value: "preview", label: "Preview" },
      ]}
      aria-label="View"
    />
    {#if view === "write"}
      <Button icon={ImagePlus} disabled={uploading > 0} onclick={() => picker?.click()}>
        {uploading ? "Uploading…" : "Add image"}
      </Button>
    {/if}
    <input
      bind:this={picker}
      type="file"
      accept={IMAGE_ACCEPT}
      multiple
      hidden
      onchange={async (event) => {
        const input = event.currentTarget;
        await addImages([...(input.files ?? [])]);
        input.value = "";
      }}
    />
  </div>
  {#if problem}<Text role="alert" class="problem">{problem}</Text>{/if}
  {#if view === "write"}
    <FormGroup>
      <Textarea
        bind:value
        bind:ref={textarea}
        height={480}
        resize="vertical"
        minHeight={240}
        maxHeight={2000}
        appearance="subtle"
        aria-label={label}
        {placeholder}
        {onpaste}
        {ondrop}
      />
    </FormGroup>
    <Text variant="small-label">
      Markdown. Paste or drop images to add them. A caption goes in quotes after the image's
      address: ![Description](address "Caption").
    </Text>
  {:else}
    <div class="preview">{@render preview(renderMarkdown(value))}</div>
  {/if}
</section>

<style>
  section {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 650px;
  }

  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .preview {
    width: 100%;
    max-width: 500px;
    margin: 16px auto;
  }

  section > :global(.problem) {
    color: var(--og-color-danger);
  }
</style>
