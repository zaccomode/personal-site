<script lang="ts">
  import { Text, squircle } from "oganesson-svelte";
  import { parseImageUrl } from "#lib/image-url.ts";
  import type { ProjectSummary } from "#lib/types.ts";
  import CardLift from "./CardLift.svelte";

  let { project }: { project: ProjectSummary } = $props();

  const image = $derived(parseImageUrl(project.imageUrl));
</script>

<CardLift>
  <a href="/projects/{project.slug}" {@attach squircle()}>
    <!-- The link is named by the text below, so the image needs no description of its own. -->
    {#if image.src}<img src={image.src} alt="" width="900" height="500" />{/if}
    <span class={["overlay", !image.src && "always"]}>
      <span class="text">
        <span class="serif-heading">{project.name}</span>
        <Text as="span">{project.tagline}</Text>
      </span>
    </span>
  </a>
</CardLift>

<style>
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
    display: grid;
    place-items: center;
    padding: 12px;
    background: rgba(0, 0, 0, 0.251);
    -webkit-backdrop-filter: blur(4px);
    backdrop-filter: blur(4px);
    text-align: center;
    opacity: 0;
    transition: opacity var(--card-duration) ease-in-out;
  }

  .text {
    display: flex;
    flex-direction: column;
    gap: 4px;
    scale: 0.95;
    transition: scale var(--card-duration) ease-in-out;
  }

  a:focus-visible .overlay,
  .overlay.always {
    opacity: 1;
  }

  a:focus-visible .text,
  .always .text {
    scale: 1;
  }

  /* Touch screens go straight to the project, without a flash of the overlay. */
  @media (hover: hover) {
    a:hover .overlay {
      opacity: 1;
    }

    a:hover .text {
      scale: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .text {
      scale: 1;
    }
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
