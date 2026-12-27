<script lang="ts">
  import { Text, squircle } from "oganesson-svelte";

  let { href, title, text }: { href: string; title: string; text: string } = $props();
</script>

<!-- The shadow sits outside the smooth corners, which would clip it. -->
<div class="shadow">
  <a {href} {@attach squircle()}>
    <span class="serif-heading">{title}</span>
    <Text as="span" class="text">{text}</Text>
  </a>
</div>

<style>
  .shadow {
    border-radius: var(--card-radius);
    transition: box-shadow var(--og-duration-hover-out) var(--og-ease-out);
  }

  .shadow:has(a:hover, a:focus-visible) {
    box-shadow: var(--card-shadow);
    transition-duration: 0ms;
  }

  a {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 4px;
    height: 100%;
    padding: 12px;
    border-radius: var(--card-radius);
    background: var(--og-bg-acrylic);
    box-shadow: var(--og-acrylic-highlight);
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
    border: 1px solid var(--og-color-dark-secondary);
    border-radius: inherit;
  }
</style>
