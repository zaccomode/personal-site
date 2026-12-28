<script lang="ts">
  import { onNavigate } from "$app/navigation";
  import { page } from "$app/state";
  import { Mail } from "@lucide/svelte";
  import IconBrandGithub from "@tabler/icons-svelte-runes/icons/brand-github";
  import IconBrandInstagram from "@tabler/icons-svelte-runes/icons/brand-instagram";
  import IconBrandLinkedin from "@tabler/icons-svelte-runes/icons/brand-linkedin";
  import IconBrandThreads from "@tabler/icons-svelte-runes/icons/brand-threads";
  import { IconButton, Text } from "oganesson-svelte";
  import { DESCRIPTION } from "#lib/site.ts";
  import type { LayoutProps } from "./$types";

  let { children }: LayoutProps = $props();

  const socials = [
    { label: "GitHub", href: "https://github.com/zaccomode", icon: IconBrandGithub },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/zaccomode/", icon: IconBrandLinkedin },
    { label: "Instagram", href: "https://www.instagram.com/zaccomode/", icon: IconBrandInstagram },
    { label: "Threads", href: "https://threads.net/@zaccomode", icon: IconBrandThreads },
    { label: "Email", href: "mailto:isaac@isaacshea.com", icon: Mail },
  ];

  const tabs = [
    { label: "Major Projects", href: "/" },
    { label: "Minor Projects", href: "/minor-projects" },
    { label: "Writing", href: "/writing" },
  ];

  // On arrival the cards follow the five layers above them. Switching tabs
  // replaces only the cards, so then they start straight away.
  let cardsStart = $state(5);
  onNavigate(() => {
    cardsStart = 0;
  });
</script>

<header>
  <enhanced:img
    class="avatar layer"
    src="#lib/assets/avatar.png?w=300;200;100"
    sizes="100px"
    alt="Isaac Shea"
    fetchpriority="high"
  />
  <div class="intro">
    <h1 class="serif-title layer" style="--layer: 1">Hi! I’m Isaac Shea</h1>
    <Text class="layer" style="--layer: 2">{DESCRIPTION}</Text>
    <div class="socials layer" style="--layer: 3">
      {#each socials as { label, href, icon } (href)}
        <IconButton {icon} {label} {href} rel="me" />
      {/each}
    </div>
  </div>
</header>

<main>
  <nav class="layer" style="--layer: 4" aria-label="Work">
    {#each tabs as { label, href } (href)}
      <!-- Switching tabs keeps the scroll position. -->
      <a
        {href}
        aria-current={page.url.pathname === href ? "page" : undefined}
        data-sveltekit-reset="false"
      >
        {label}
      </a>
    {/each}
  </nav>
  <div style:--layer-start={cardsStart}>{@render children()}</div>
</main>

<footer class="layer">
  <Text variant="caption" class="copyright">Copyright {new Date().getFullYear()} Isaac Shea</Text>
  <Text variant="caption">All projects were made using 100% ethically-sourced ideas.</Text>
</footer>

<style>
  header {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  header :global(.avatar) {
    width: 100px;
    height: 100px;
    border-radius: 50%;
    object-fit: cover;
  }

  .intro {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .socials {
    display: flex;
    gap: 4px;
  }

  main {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  nav {
    display: flex;
    gap: 8px;
    border-bottom: 1px solid color-mix(in srgb, var(--og-color-fg) 20%, transparent);
  }

  nav a {
    margin-bottom: -1px;
    padding: 4px 4px 3px;
    border-bottom: 1px solid transparent;
    color: var(--og-color-fg-secondary);
    font-family: var(--font-serif);
    font-size: 18px;
    font-style: italic;
    line-height: 21px;
    text-decoration: none;
    transition: color var(--og-duration-hover-out) var(--og-ease-out);
  }

  nav a:is(:hover, [aria-current]) {
    color: var(--og-color-fg);
    transition-duration: 0ms;
  }

  nav a[aria-current] {
    border-color: var(--og-color-fg);
  }

  footer {
    /* After the three rows of major projects. */
    --layer: 8;
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px;
    border-radius: var(--card-radius);
    background: var(--og-bg-acrylic);
  }

  footer :global(.copyright) {
    color: var(--og-color-fg);
  }

  @media (max-width: 479px) {
    /* The cards are in one column here, so there are six rows. */
    footer {
      --layer: 11;
    }
  }

  @media (max-width: 379px) {
    nav a {
      font-size: 16px;
    }
  }
</style>
