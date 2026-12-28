<script lang="ts">
  import { Text, squircle } from "oganesson-svelte";
  import CardLift from "./CardLift.svelte";

  let { href, title, text }: { href: string; title: string; text: string } = $props();
</script>

<CardLift>
  <a {href} {@attach squircle()}>
    <span class="serif-heading">{title}</span>
    <Text as="span" class="text">{text}</Text>
  </a>
</CardLift>

<style>
  a {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 4px;
    height: 100%;
    padding: 12px;
    border-radius: var(--card-radius);
    background: var(--og-bg-acrylic);
    /* White in light mode, and nothing in dark mode, like other flat surfaces. */
    box-shadow: inset 0 1px 6px 0 var(--og-elevated-highlight);
    color: inherit;
    text-decoration: none;
  }

  a > :global(.text) {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 4;
    line-clamp: 4;
  }

  a:focus-visible {
    outline: none;
  }

  a:focus-visible::after {
    content: "";
    position: absolute;
    inset: 0;
    border: 1px solid var(--og-color-fg-secondary);
    border-radius: inherit;
  }
</style>
