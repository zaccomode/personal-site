<script lang="ts">
  import { page } from "$app/state";
  import { Button, Text } from "oganesson-svelte";

  const missing = $derived(page.status === 404);
</script>

<svelte:head>
  <title>{missing ? "Page not found" : "Something went wrong"}</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<main class="site">
  <h1 class="serif-title layer">{missing ? "Page not found" : "Something went wrong"}</h1>
  <Text class="layer" style="--layer: 1">
    {missing
      ? "This page doesn't exist, or it has moved."
      : "The page couldn't be loaded. Try again in a moment."}
  </Text>
  <div class="layer" style="--layer: 2">
    <Button appearance="prominent" href="/">Go to the home page</Button>
  </div>
</main>

<style>
  main {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 548px;
    margin: 0 auto;
    padding: 24px;
  }
</style>
