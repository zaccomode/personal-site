<script lang="ts">
  import { page } from "$app/state";
  import { ArrowUpRight, FolderKanban, PenLine } from "@lucide/svelte";
  import { Button, Text } from "oganesson-svelte";
  import type { LayoutProps } from "./$types";

  let { data, children }: LayoutProps = $props();

  const sections = [
    { label: "Writing", href: "/admin/writing", icon: PenLine },
    { label: "Projects", href: "/admin/projects", icon: FolderKanban },
  ];
</script>

<svelte:head>
  <meta name="robots" content="noindex" />
</svelte:head>

<div class="column">
  <nav aria-label="Sections">
    {#each sections as { label, href, icon } (href)}
      <Button {href} {icon} active={page.url.pathname.startsWith(href)}>{label}</Button>
    {/each}
    <span class="site">
      <Button href="/" icon={ArrowUpRight} iconPosition="right">View site</Button>
    </span>
  </nav>
  <main>{@render children()}</main>
  <footer>
    <Text variant="caption">{data.email ? `Signed in as ${data.email}` : "Local development"}</Text>
  </footer>
</div>

<style>
  .column {
    display: flex;
    flex-direction: column;
    gap: 24px;
    max-width: 698px;
    margin: 0 auto;
    padding: 24px;
  }

  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .site {
    margin-left: auto;
  }
</style>
