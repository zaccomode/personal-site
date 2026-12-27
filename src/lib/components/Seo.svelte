<script lang="ts">
  import { NAME, ORIGIN } from "#lib/site.ts";

  interface Props {
    title: string;
    description: string;
    /** The page's path on the site, starting with a slash. */
    path: string;
    /** An image for link previews: a full URL or a path. */
    image?: string;
    type?: "website" | "article";
    /** YYYY-MM-DD, for articles. */
    publishedOn?: string;
    /** Structured data for search engines. */
    jsonLd?: Record<string, unknown>;
  }

  let {
    title,
    description,
    path,
    image = "/preview.png",
    type = "website",
    publishedOn,
    jsonLd,
  }: Props = $props();

  const url = $derived(`${ORIGIN}${path}`);
  const imageUrl = $derived(new URL(image, ORIGIN).href);
  // Data goes in a script element, so "<" is escaped to keep text from ending it early.
  const structured = $derived.by(() => {
    if (!jsonLd) return "";
    const json = JSON.stringify({ "@context": "https://schema.org", ...jsonLd });
    const tag = "script";
    return `<${tag} type="application/ld+json">${json.replace(/</g, "\\u003c")}</${tag}>`;
  });
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={url} />
  <meta property="og:site_name" content={NAME} />
  <meta property="og:type" content={type} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={url} />
  <meta property="og:image" content={imageUrl} />
  <meta name="twitter:card" content="summary_large_image" />
  {#if publishedOn}
    <meta property="article:published_time" content={publishedOn} />
    <meta property="article:author" content={NAME} />
  {/if}
  {@html structured}
</svelte:head>
