<script lang="ts">
  import { ImagePlus, Trash2 } from "@lucide/svelte";
  import { Button, Text, squircle } from "oganesson-svelte";
  import { parseImageUrl } from "#lib/image-url.ts";
  import { IMAGE_ACCEPT, uploadImage } from "./upload.ts";

  let { value = $bindable() }: { value: string } = $props();

  let picker = $state<HTMLInputElement>();
  let uploading = $state(false);
  let problem = $state("");

  async function upload(file: File) {
    uploading = true;
    problem = "";
    try {
      value = await uploadImage(file);
    } catch (cause) {
      problem = cause instanceof Error ? cause.message : "The image couldn't be uploaded.";
    } finally {
      uploading = false;
    }
  }
</script>

<div class="field">
  {#if value}
    <img src={parseImageUrl(value).src} alt="" {@attach squircle()} />
  {/if}
  <div class="actions">
    <Button icon={ImagePlus} disabled={uploading} onclick={() => picker?.click()}>
      {uploading ? "Uploading…" : value ? "Replace image" : "Add image"}
    </Button>
    {#if value}
      <Button icon={Trash2} colorway="danger" onclick={() => (value = "")}>Remove</Button>
    {/if}
  </div>
  <Text variant="small-label">900 × 500 pixels fits the project cards exactly.</Text>
  {#if problem}<Text role="alert" style="color: var(--og-color-danger)">{problem}</Text>{/if}
  <input
    bind:this={picker}
    type="file"
    accept={IMAGE_ACCEPT}
    hidden
    onchange={async (event) => {
      const input = event.currentTarget;
      if (input.files?.[0]) await upload(input.files[0]);
      input.value = "";
    }}
  />
</div>

<style>
  .field {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  img {
    width: 246px;
    aspect-ratio: 9 / 5;
    object-fit: cover;
    border-radius: var(--card-radius);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
</style>
