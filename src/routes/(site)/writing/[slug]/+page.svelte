<script lang="ts">
  import PostView from "#lib/components/PostView.svelte";
  import Seo from "#lib/components/Seo.svelte";
  import TopBar from "#lib/components/TopBar.svelte";
  import { NAME, ORIGIN } from "#lib/site.ts";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const post = $derived(data.post);
  const path = $derived(`/writing/${post.slug}`);
</script>

<Seo
  title="{post.title} · Isaac Shea"
  description={data.description}
  {path}
  type="article"
  publishedOn={post.publishedOn}
  jsonLd={{
    "@type": "BlogPosting",
    headline: post.title,
    description: data.description,
    datePublished: post.publishedOn,
    dateModified: post.updatedAt,
    mainEntityOfPage: `${ORIGIN}${path}`,
    image: `${ORIGIN}/preview.png`,
    author: { "@type": "Person", name: NAME, url: ORIGIN },
  }}
/>

<TopBar back="/writing" backLabel="Writing" title={post.title} />
<main><PostView title={post.title} publishedOn={post.publishedOn} html={data.html} /></main>
