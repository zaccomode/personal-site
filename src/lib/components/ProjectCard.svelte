<script lang="ts">
  import { Text, squircle } from "oganesson-svelte";
  import { parseImageUrl } from "#lib/image-url.ts";
  import type { ProjectSummary } from "#lib/types.ts";

  let { project }: { project: ProjectSummary } = $props();

  const image = $derived(parseImageUrl(project.imageUrl));
</script>

<!-- The shadow sits outside the smooth corners, which would clip it. -->
<div class="shadow">
  <a href="/projects/{project.slug}" {@attach squircle()}>
    <!-- The link is named by the text below, so the image needs no description of its own. -->
    {#if image.src}<img src={image.src} alt="" width="900" height="500" />{/if}
    <span class={["overlay", !image.src && "always"]}>
      <span class="serif-heading">{project.name}</span>
      <Text as="span">{project.tagline}</Text>
    </span>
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
    display: block;
    aspect-ratio: 9 / 5;
    overflow: hidden;
    border-radius: var(--card-radius);
    background: var(--og-color-dark);
    color: var(--og-color-white);
    text-decoration: none;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .overlay {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 12px;
    background: rgba(0, 0, 0, 0.251);
    -webkit-backdrop-filter: blur(4px);
    backdrop-filter: blur(4px);
    text-align: center;
    opacity: 0;
    transition: opacity var(--og-duration-hover-out) var(--og-ease-out);
  }

  a:is(:hover, :focus-visible) .overlay,
  .overlay.always {
    opacity: 1;
    transition-duration: 0ms;
  }

  a:focus-visible {
    outline: none;
  }

  /* An inset line, as the smooth corners would clip an outline. */
  a:focus-visible::after {
    content: "";
    position: absolute;
    inset: 0;
    border: 2px solid var(--og-color-white);
    border-radius: inherit;
  }
</style>
