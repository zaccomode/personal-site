<script lang="ts">
  import { Globe } from "@lucide/svelte";
  import IconBrandAndroid from "@tabler/icons-svelte-runes/icons/brand-android";
  import IconBrandApple from "@tabler/icons-svelte-runes/icons/brand-apple";
  import IconBrandGithub from "@tabler/icons-svelte-runes/icons/brand-github";
  import { Button, Text, squircle } from "oganesson-svelte";
  import { parseImageUrl } from "#lib/image-url.ts";
  import type { Project } from "#lib/types.ts";

  interface Props {
    project: Pick<Project, "name" | "tagline" | "description" | "imageUrl" | "imageAlt" | "links">;
    /** The body, already rendered from Markdown. */
    html: string;
  }

  let { project, html }: Props = $props();

  const icons = {
    web: Globe,
    apple: IconBrandApple,
    android: IconBrandAndroid,
    github: IconBrandGithub,
  };
  const image = $derived(parseImageUrl(project.imageUrl));
</script>

<article>
  {#if image.src}
    <img
      class="layer"
      style="--layer: 1"
      src={image.src}
      alt={project.imageAlt}
      width={image.width}
      height={image.height}
      {@attach squircle()}
    />
  {/if}
  <header>
    <h1 class="serif-title layer" style="--layer: 2">{project.name}</h1>
    <Text class="layer" style="--layer: 3">{project.description || project.tagline}</Text>
    {#if project.links.length}
      <div class="links layer" style="--layer: 4">
        {#each project.links as link, i (i)}
          <Button
            href={link.url}
            icon={icons[link.icon]}
            appearance={i === 0 ? "prominent" : "subtle"}
          >
            {link.label}
          </Button>
        {/each}
      </div>
    {/if}
  </header>
  {#if html}
    <div class="prose" style="--layer-start: 5">{@html html}</div>
  {/if}
</article>

<style>
  article {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  img {
    width: 100%;
    border-radius: var(--card-radius);
  }

  header {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
</style>
