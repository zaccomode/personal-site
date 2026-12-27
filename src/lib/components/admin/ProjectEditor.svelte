<script lang="ts">
  import { enhance } from "$app/forms";
  import { Plus, X } from "@lucide/svelte";
  import {
    Button,
    Form,
    FormField,
    FormGroup,
    IconButton,
    Select,
    SortableHandle,
    SortableList,
    TextInput,
    Textarea,
  } from "oganesson-svelte";
  import { untrack } from "svelte";
  import ProjectView from "#lib/components/ProjectView.svelte";
  import { slugify } from "#lib/text.ts";
  import type { LinkIcon, Project } from "#lib/types.ts";
  import { createEditor } from "./editor.svelte.ts";
  import ImageField from "./ImageField.svelte";
  import MarkdownField from "./MarkdownField.svelte";
  import SaveBar from "./SaveBar.svelte";

  let { initial, isNew }: { initial: Omit<Project, "id" | "updatedAt">; isNew: boolean } = $props();

  const MAX_LINKS = 5;
  const icons: { value: LinkIcon; label: string }[] = [
    { value: "web", label: "Website" },
    { value: "apple", label: "App Store" },
    { value: "android", label: "Android" },
    { value: "github", label: "GitHub" },
  ];

  const fields = $state(untrack(() => ({ ...initial })));
  // The sortable list needs a stable key for each link.
  let links = $state(
    untrack(() => initial.links.map((link) => ({ ...link, key: crypto.randomUUID() as string }))),
  );
  const project = $derived({
    ...fields,
    links: links.map(({ label, url, icon }) => ({ label, url, icon })),
  });
  const editor = createEditor(
    () => project,
    (status) => (fields.status = status),
  );

  // A new project's address follows its name until the address is edited.
  let ownSlug = $state(untrack(() => !isNew));
</script>

<SaveBar
  title={isNew ? "New project" : "Edit project"}
  back="/admin/projects"
  noun="project"
  form="project-editor"
  {editor}
  status={fields.status}
  {isNew}
  href="/projects/{fields.slug}"
/>

<Form id="project-editor" method="POST" action="?/save" {@attach enhance(editor.submit)}>
  <FormGroup>
    <FormField label="Name" required>
      <TextInput
        bind:value={fields.name}
        placeholder="My new project..."
        maxlength={100}
        oninput={() => {
          if (!ownSlug) fields.slug = slugify(fields.name);
        }}
      />
    </FormField>
    <FormField
      label="Address"
      description="isaacshea.com/projects/{fields.slug ||
      '…'}. Links to the old address stop working if you change it."
      required
    >
      <TextInput
        bind:value={fields.slug}
        placeholder="my-new-project..."
        maxlength={100}
        oninput={() => (ownSlug = true)}
      />
    </FormField>
    <FormField label="List" required>
      <Select
        bind:value={fields.kind}
        items={[
          { value: "major", label: "Major projects" },
          { value: "minor", label: "Minor projects" },
        ]}
      />
    </FormField>
    <FormField label="Tagline" description="Shown on the project's card." required>
      <Textarea
        bind:value={fields.tagline}
        height={60}
        maxlength={200}
        placeholder="What it does, in a sentence..."
      />
    </FormField>
    <FormField
      label="Introduction"
      description="Shown under the name on the project's page. Leave it empty to use the tagline."
    >
      <Textarea
        bind:value={fields.description}
        height={80}
        maxlength={1000}
        placeholder="Why you made it..."
      />
    </FormField>
  </FormGroup>

  <FormGroup title="Image">
    <ImageField bind:value={fields.imageUrl} />
    {#if fields.imageUrl}
      <FormField label="Image description" description="For people who can't see the image.">
        <TextInput
          bind:value={fields.imageAlt}
          placeholder="The app open on an iPhone..."
          maxlength={500}
        />
      </FormField>
    {/if}
  </FormGroup>

  <FormGroup title="Links">
    {#if links.length}
      <SortableList bind:items={links} label={(_, i) => `Move link ${i + 1}`}>
        {#snippet row(link, i, handle)}
          <SortableHandle {...handle} />
          <div class="link">
            <TextInput
              bind:value={links[i]!.label}
              placeholder="Visit website..."
              maxlength={50}
              aria-label="Link {i + 1} label"
            />
            <Select bind:value={links[i]!.icon} items={icons} aria-label="Link {i + 1} icon" />
            <div class="url">
              <TextInput
                type="url"
                bind:value={links[i]!.url}
                placeholder="https://example.com..."
                aria-label="Link {i + 1} address"
              />
            </div>
          </div>
          <IconButton
            icon={X}
            label="Remove link {i + 1}"
            size="small"
            onclick={() => (links = links.filter(({ key }) => key !== link.key))}
          />
        {/snippet}
      </SortableList>
    {/if}
    <div>
      <Button
        icon={Plus}
        disabled={links.length >= MAX_LINKS}
        onclick={() =>
          links.push({ key: crypto.randomUUID(), label: "Visit Website", url: "", icon: "web" })
        }
      >
        Add link
      </Button>
    </div>
  </FormGroup>

  <MarkdownField
    bind:value={fields.body}
    label="More about the project"
    placeholder="Anything else worth saying..."
  >
    {#snippet preview(html)}<ProjectView {project} {html} />{/snippet}
  </MarkdownField>
</Form>

<style>
  .link {
    display: grid;
    flex: 1;
    grid-template-columns: 1fr 1fr;
    gap: 4px;
    min-width: 0;
  }

  .url {
    grid-column: 1 / -1;
  }
</style>
