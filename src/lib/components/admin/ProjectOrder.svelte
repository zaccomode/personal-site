<script lang="ts">
  import { ChevronRight } from "@lucide/svelte";
  import { FormGroup, RowButton, SortableHandle, SortableList, Text } from "oganesson-svelte";
  import type { Status } from "#lib/types.ts";

  interface Item {
    key: string;
    name: string;
    status: Status;
  }

  let { title, projects }: { title: string; projects: Item[] } = $props();

  // A new order shows straight away, and goes back if it can't be saved.
  let items = $derived(projects);
  let problem = $state("");

  async function save() {
    problem = "";
    const response = await fetch("/admin/api/projects/order", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: items.map(({ key }) => key) }),
    }).catch(() => null);
    if (response?.ok) return;
    items = projects;
    problem = "The new order couldn't be saved. Try again.";
  }
</script>

<FormGroup {title}>
  {#if items.length}
    <SortableList bind:items label={(item) => `Move ${item.name}`} onreorder={save}>
      {#snippet row(item, _, handle)}
        <SortableHandle {...handle} />
        <RowButton
          href="/admin/projects/{item.key}"
          secondaryLabel={item.status === "draft" ? "Draft" : undefined}
          secondaryIcon={ChevronRight}
        >
          {item.name}
        </RowButton>
      {/snippet}
    </SortableList>
  {:else}
    <Text>None yet.</Text>
  {/if}
</FormGroup>
{#if problem}<Text role="alert" style="color: var(--og-color-danger)">{problem}</Text>{/if}
